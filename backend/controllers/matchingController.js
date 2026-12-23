const Job = require('../models/Job');
const Resume = require('../models/Resume');
const CandidateProfile = require('../models/CandidateProfile');
const MatchResult = require('../models/MatchResult');
const { callAI } = require('../services/aiService');

// ─── EVALUATE CANDIDATE MATCH FOR A JOB ────
// @desc    Calculate match score between logged-in candidate and a specific job
// @route   GET /api/jobs/:id/match
// @access  Private (Candidate)
const getJobMatch = async (req, res) => {
  try {
    const jobId = req.params.id;

    // 1. Fetch Job
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // 2. Fetch candidate's profile
    const profile = await CandidateProfile.findOne({ userId: req.user.id });

    // 3. Fetch candidate's latest processed resume
    const resume = await Resume.findOne({
      userId: req.user.id,
      isProcessed: true
    }).sort({ createdAt: -1 });

    // Combine candidate skills from profile and parsed resume
    const profileSkills = profile?.skills || [];
    const resumeSkills = resume?.parsedData?.skills || [];
    const combinedSkills = Array.from(new Set([...profileSkills, ...resumeSkills]));

    // Candidate experience and education
    const candidateExperience = profile?.totalExperienceYears || 0;
    const candidateEducation = profile?.highestEducation || '';
    const resumeText = resume?.extractedText || profile?.summary || '';

    // If candidate has neither resume nor profile skills
    if (combinedSkills.length === 0 && !resumeText) {
      return res.json({
        success: true,
        hasData: false,
        message: 'Please complete your profile or upload a resume to see matching analysis.',
        data: {
          overallScore: 0,
          skillScore: 0,
          textSimilarity: 0,
          experienceScore: 0,
          educationScore: 0,
          matchedSkills: [],
          missingSkills: job.requiredSkills || []
        }
      });
    }

    // 4. Prepare payload for FastAPI AI Service
    const aiPayload = {
      resume_text: resumeText,
      candidate_skills: combinedSkills,
      candidate_experience_years: candidateExperience,
      candidate_education: candidateEducation,
      job_description: job.description,
      required_skills: job.requiredSkills,
      preferred_skills: job.preferredSkills || [],
      experience_min: job.experienceMin,
      experience_max: job.experienceMax,
      required_education: job.education
    };

    // 5. Call Python AI Service
    const aiResponse = await callAI('/api/match', aiPayload);
    const matchData = aiResponse.data;

    // 6. Save or update MatchResult in MongoDB
    const matchResult = await MatchResult.findOneAndUpdate(
      { candidateId: req.user.id, jobId: job._id },
      {
        candidateId: req.user.id,
        jobId: job._id,
        resumeId: resume?._id || null,
        overallScore: matchData.overall_score,
        skillScore: matchData.skill_score,
        textSimilarity: matchData.text_similarity,
        experienceScore: matchData.experience_score,
        educationScore: matchData.education_score,
        matchedSkills: matchData.matched_skills,
        missingSkills: matchData.missing_skills
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json({
      success: true,
      hasData: true,
      message: 'Match score calculated successfully',
      data: {
        overallScore: matchResult.overallScore,
        skillScore: matchResult.skillScore,
        textSimilarity: matchResult.textSimilarity,
        experienceScore: matchResult.experienceScore,
        educationScore: matchResult.educationScore,
        matchedSkills: matchResult.matchedSkills,
        missingSkills: matchResult.missingSkills,
        weights: matchData.weights
      }
    });

  } catch (error) {
    console.error('Match Calculation Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to calculate match score: ' + error.message
    });
  }
};

module.exports = { getJobMatch };