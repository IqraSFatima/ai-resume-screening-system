const Job = require('../models/Job');
const MatchResult = require('../models/MatchResult');
const Resume = require('../models/Resume');
const CandidateProfile = require('../models/CandidateProfile');
const { explainMatch, getResumeTips } = require('../services/geminiService');

// @desc    Get AI explanation for a resume-job match
// @route   POST /api/ai/explain-match
// @access  Private
const getMatchExplanation = async (req, res) => {
  try {
    const { jobId, candidateId } = req.body;

    // Use logged in user ID if candidateId not explicitly provided (candidate view)
    const targetCandidateId = candidateId || req.user.id;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Find match score record
    const match = await MatchResult.findOne({
      jobId,
      candidateId: targetCandidateId
    });

    const score = match ? match.overallScore : 50;
    const matchedSkills = match ? match.matchedSkills : [];
    const missingSkills = match ? match.missingSkills : job.requiredSkills;

    const aiResult = await explainMatch({
      jobTitle: job.title,
      company: job.company,
      score,
      matchedSkills,
      missingSkills
    });

    res.json({
      success: true,
      data: aiResult
    });
  } catch (error) {
    console.error('AI Explanation Controller Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to generate explanation'
    });
  }
};

// @desc    Get AI suggestions to improve resume
// @route   GET /api/ai/resume-suggestions
// @access  Private (Candidate)
const getCandidateResumeSuggestions = async (req, res) => {
  try {
    const profile = await CandidateProfile.findOne({ userId: req.user.id });
    const resume = await Resume.findOne({ userId: req.user.id, isProcessed: true })
      .sort({ createdAt: -1 });

    const skills = Array.from(new Set([
      ...(profile?.skills || []),
      ...(resume?.parsedData?.skills || [])
    ]));

    const aiResult = await getResumeTips({
      skills,
      experienceYears: profile?.totalExperienceYears || 0,
      summary: profile?.summary || resume?.extractedText?.substring(0, 300) || ''
    });

    res.json({
      success: true,
      data: aiResult
    });
  } catch (error) {
    console.error('Resume Suggestions Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to generate resume suggestions'
    });
  }
};

module.exports = { getMatchExplanation, getCandidateResumeSuggestions };