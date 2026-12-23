const Application = require('../models/Application');
const Job = require('../models/Job');
const Resume = require('../models/Resume');
const MatchResult = require('../models/MatchResult');
const CandidateProfile = require('../models/CandidateProfile');
const { callAI } = require('../services/aiService');

// ─── APPLY FOR A JOB ────────────────────────
const applyForJob = async (req, res) => {
  try {
    const { jobId, resumeId } = req.body;

    if (!jobId || !resumeId) {
      return res.status(400).json({ success: false, message: 'Please provide jobId and resumeId' });
    }

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (!job.isActive) return res.status(400).json({ success: false, message: 'Job is no longer active' });

    const existingApp = await Application.findOne({ candidateId: req.user.id, jobId });
    if (existingApp) return res.status(400).json({ success: false, message: 'You have already applied for this job' });

    const resume = await Resume.findOne({ _id: resumeId, userId: req.user.id });
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found' });

    let matchResult = await MatchResult.findOne({ candidateId: req.user.id, jobId });

    if (!matchResult) {
      const profile = await CandidateProfile.findOne({ userId: req.user.id });
      const combinedSkills = Array.from(new Set([
        ...(profile?.skills || []),
        ...(resume.parsedData?.skills || [])
      ]));

      try {
        const aiResponse = await callAI('/api/match', {
          resume_text: resume.extractedText || profile?.summary || '',
          candidate_skills: combinedSkills,
          candidate_experience_years: profile?.totalExperienceYears || 0,
          candidate_education: profile?.highestEducation || '',
          job_description: job.description,
          required_skills: job.requiredSkills,
          preferred_skills: job.preferredSkills || [],
          experience_min: job.experienceMin,
          experience_max: job.experienceMax,
          required_education: job.education
        });
        const d = aiResponse.data;
        matchResult = await MatchResult.create({
          candidateId: req.user.id, jobId, resumeId,
          overallScore: d.overall_score, skillScore: d.skill_score,
          textSimilarity: d.text_similarity, experienceScore: d.experience_score,
          educationScore: d.education_score, matchedSkills: d.matched_skills,
          missingSkills: d.missing_skills
        });
      } catch (aiErr) {
        console.error('AI match on apply failed:', aiErr.message);
        matchResult = { overallScore: 0, skillScore: 0, textSimilarity: 0, experienceScore: 0, educationScore: 0, matchedSkills: [], missingSkills: [] };
      }
    }

    const application = await Application.create({
      candidateId: req.user.id, jobId, resumeId,
      matchScore: matchResult.overallScore,
      matchDetails: {
        skillScore: matchResult.skillScore,
        experienceScore: matchResult.experienceScore,
        educationScore: matchResult.educationScore,
        textSimilarity: matchResult.textSimilarity,
        matchedSkills: matchResult.matchedSkills,
        missingSkills: matchResult.missingSkills
      },
      status: 'applied'
    });

    res.status(201).json({ success: true, message: 'Application submitted!', data: { application } });
  } catch (error) {
    console.error('Apply Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error processing application' });
  }
};

// ─── GET APPLICATIONS ───────────────────────
const getApplications = async (req, res) => {
  try {
    let applications;

    if (req.user.role === 'candidate') {
      applications = await Application.find({ candidateId: req.user.id })
        .populate('jobId', 'title company location employmentType isActive')
        .populate('resumeId', 'originalName')
        .sort({ createdAt: -1 });
    } else {
      const myJobs = await Job.find({ recruiterId: req.user.id }).select('_id');
      const jobIds = myJobs.map(j => j._id);

      applications = await Application.find({ jobId: { $in: jobIds } })
        .populate('candidateId', 'name email')
        .populate('jobId', 'title company location')
        .populate('resumeId', 'originalName _id')
        .sort({ matchScore: -1 });
    }

    res.json({ success: true, count: applications.length, data: { applications } });
  } catch (error) {
    console.error('GetApplications Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching applications' });
  }
};

// ─── UPDATE APPLICATION STATUS (FIXED) ──────
const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatus = ['applied', 'reviewed', 'shortlisted', 'rejected'];

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    // FIX: Find application first, then separately verify job ownership
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // FIX: Fetch the job separately to check recruiter ownership
    const job = await Job.findById(application.jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Associated job not found' });
    }

    if (job.recruiterId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to manage this application' });
    }

    application.status = status;
    await application.save();

    res.json({
      success: true,
      message: `Application updated to: ${status}`,
      data: { application }
    });
  } catch (error) {
    console.error('Update Status Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating status' });
  }
};

module.exports = { applyForJob, getApplications, updateStatus };