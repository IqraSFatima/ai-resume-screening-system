const Job = require('../models/Job');
const User = require('../models/User');
const Resume = require('../models/Resume');
const CandidateProfile = require('../models/CandidateProfile');
const MatchResult = require('../models/MatchResult');
const { callAI } = require('../services/aiService');

// ─── LOCAL FALLBACK SCORING (when AI service is down) ───
const localSkillScore = (candidateSkills, requiredSkills, preferredSkills) => {
  const candLower = new Set(candidateSkills.map(s => s.toLowerCase()));
  const reqLower = requiredSkills.map(s => s.toLowerCase());
  const prefLower = (preferredSkills || []).map(s => s.toLowerCase());

  const reqMatch = reqLower.filter(s => candLower.has(s)).length;
  const prefMatch = prefLower.filter(s => candLower.has(s)).length;

  const reqScore = reqLower.length > 0 ? reqMatch / reqLower.length : 1;
  const prefScore = prefLower.length > 0 ? prefMatch / prefLower.length : 0.5;

  return {
    score: Math.round((0.7 * reqScore + 0.3 * prefScore) * 100),
    matched: candidateSkills.filter(s => reqLower.includes(s.toLowerCase()) || prefLower.includes(s.toLowerCase())),
    missing: requiredSkills.filter(s => !candLower.has(s.toLowerCase()))
  };
};

// ─── GET JOB RECOMMENDATIONS FOR CANDIDATE ───
const getRecommendations = async (req, res) => {
  try {
    const profile = await CandidateProfile.findOne({ userId: req.user.id });
    const resume = await Resume.findOne({ userId: req.user.id, isProcessed: true }).sort({ createdAt: -1 });

    const profileSkills = profile?.skills || [];
    const resumeSkills = resume?.parsedData?.skills || [];
    const combinedSkills = Array.from(new Set([...profileSkills, ...resumeSkills]));
    const candidateExperience = profile?.totalExperienceYears || 0;
    const candidateEducation = profile?.highestEducation || '';
    const resumeText = resume?.extractedText || profile?.summary || '';

    if (combinedSkills.length === 0 && !resumeText) {
      return res.json({
        success: true,
        message: 'Please complete your profile or upload a resume to receive recommendations.',
        data: { recommendations: [], totalJobsEvaluated: 0 }
      });
    }

    const jobs = await Job.find({ isActive: true });
    if (jobs.length === 0) {
      return res.json({
        success: true,
        message: 'No active jobs available.',
        data: { recommendations: [], totalJobsEvaluated: 0 }
      });
    }

    // Try AI service first
    let aiRecommendations = null;
    try {
      const formattedJobs = jobs.map(job => ({
        job_id: job._id.toString(),
        title: job.title,
        description: job.description,
        required_skills: job.requiredSkills,
        preferred_skills: job.preferredSkills || [],
        experience_min: job.experienceMin,
        experience_max: job.experienceMax,
        required_education: job.education
      }));

      const aiResponse = await callAI('/api/recommend', {
        resume_text: resumeText,
        candidate_skills: combinedSkills,
        candidate_experience_years: candidateExperience,
        candidate_education: candidateEducation,
        jobs: formattedJobs
      });
      aiRecommendations = aiResponse.data.recommendations;
    } catch (aiErr) {
      console.warn('AI service unavailable, using local fallback scoring');
    }

    // Build recommendations
    const populatedRecommendations = [];

    if (aiRecommendations) {
      // Use AI results
      for (const rec of aiRecommendations) {
        const dbJob = jobs.find(j => j._id.toString() === rec.job_id);
        if (dbJob) {
          populatedRecommendations.push({
            ...rec,
            company: dbJob.company,
            location: dbJob.location,
            employmentType: dbJob.employmentType,
            createdAt: dbJob.createdAt
          });
        }
      }
    } else {
      // FALLBACK: Local scoring
      for (const job of jobs) {
        const skillResult = localSkillScore(combinedSkills, job.requiredSkills, job.preferredSkills);

        // Simple experience score
        let expScore = 100;
        if (candidateExperience < job.experienceMin) {
          expScore = job.experienceMin > 0 ? Math.round((candidateExperience / job.experienceMin) * 100) : 100;
        } else if (candidateExperience > job.experienceMax) {
          expScore = 80;
        }

        const overall = Math.round(0.6 * skillResult.score + 0.4 * expScore);

        populatedRecommendations.push({
          job_id: job._id.toString(),
          job_title: job.title,
          company: job.company,
          location: job.location,
          employmentType: job.employmentType,
          createdAt: job.createdAt,
          overall_score: overall,
          skill_score: skillResult.score,
          text_similarity: 0,
          experience_score: expScore,
          education_score: 50,
          matched_skills: skillResult.matched,
          missing_skills: skillResult.missing
        });
      }

      populatedRecommendations.sort((a, b) => b.overall_score - a.overall_score);
    }

    res.json({
      success: true,
      message: `Generated ${populatedRecommendations.length} recommendations.`,
      data: {
        recommendations: populatedRecommendations,
        totalJobsEvaluated: jobs.length
      }
    });
  } catch (error) {
    console.error('Recommendations Error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to generate recommendations' });
  }
};

// ─── GET RANKED CANDIDATES FOR RECRUITER ────
const getRankedCandidates = async (req, res) => {
  try {
    const jobId = req.params.id;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    if (job.recruiterId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const candidates = await User.find({ role: 'candidate' });
    const rankings = [];

    for (const candidate of candidates) {
      const profile = await CandidateProfile.findOne({ userId: candidate._id });
      const resume = await Resume.findOne({ userId: candidate._id, isProcessed: true }).sort({ createdAt: -1 });

      const profileSkills = profile?.skills || [];
      const resumeSkills = resume?.parsedData?.skills || [];
      const combinedSkills = Array.from(new Set([...profileSkills, ...resumeSkills]));
      const candidateExperience = profile?.totalExperienceYears || 0;
      const candidateEducation = profile?.highestEducation || '';
      const resumeText = resume?.extractedText || profile?.summary || '';

      if (combinedSkills.length === 0 && !resumeText) continue;

      let matchData = null;

      // Try AI service
      try {
        const aiResponse = await callAI('/api/match', {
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
        });
        matchData = aiResponse.data;
      } catch (aiErr) {
        console.warn(`AI unavailable for candidate ${candidate._id}, using fallback`);
      }

      // Fallback scoring if AI failed
      if (!matchData) {
        const skillResult = localSkillScore(combinedSkills, job.requiredSkills, job.preferredSkills);
        let expScore = 100;
        if (candidateExperience < job.experienceMin) {
          expScore = job.experienceMin > 0 ? Math.round((candidateExperience / job.experienceMin) * 100) : 100;
        } else if (candidateExperience > job.experienceMax) {
          expScore = 80;
        }

        matchData = {
          overall_score: Math.round(0.6 * skillResult.score + 0.4 * expScore),
          skill_score: skillResult.score,
          text_similarity: 0,
          experience_score: expScore,
          education_score: 50,
          matched_skills: skillResult.matched,
          missing_skills: skillResult.missing
        };
      }

      // Cache in MongoDB
      try {
        await MatchResult.findOneAndUpdate(
          { candidateId: candidate._id, jobId: job._id },
          {
            candidateId: candidate._id, jobId: job._id,
            resumeId: resume?._id || null,
            overallScore: matchData.overall_score,
            skillScore: matchData.skill_score,
            textSimilarity: matchData.text_similarity,
            experienceScore: matchData.experience_score,
            educationScore: matchData.education_score,
            matchedSkills: matchData.matched_skills,
            missingSkills: matchData.missing_skills
          },
          { upsert: true }
        );
      } catch (cacheErr) {
        console.warn('Cache error:', cacheErr.message);
      }

      rankings.push({
        candidateId: candidate._id,
        name: candidate.name,
        email: candidate.email,
        phone: profile?.phone || 'N/A',
        location: profile?.location || 'N/A',
        highestEducation: candidateEducation || 'N/A',
        experienceYears: candidateExperience,
        overallScore: matchData.overall_score,
        skillScore: matchData.skill_score,
        textSimilarity: matchData.text_similarity,
        experienceScore: matchData.experience_score,
        educationScore: matchData.education_score,
        matchedSkills: matchData.matched_skills,
        missingSkills: matchData.missing_skills
      });
    }

    rankings.sort((a, b) => b.overallScore - a.overallScore);

    res.json({
      success: true,
      count: rankings.length,
      data: { rankings }
    });
  } catch (error) {
    console.error('Candidate Ranking Error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to rank candidates' });
  }
};

module.exports = { getRecommendations, getRankedCandidates };