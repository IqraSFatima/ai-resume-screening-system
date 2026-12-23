const mongoose = require('mongoose');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Resume = require('../models/Resume');
const CandidateProfile = require('../models/CandidateProfile');
const MatchResult = require('../models/MatchResult');

// Helper: Convert string ID to ObjectId for aggregation pipelines
const toObjectId = (id) => new mongoose.Types.ObjectId(id);

// ─── CANDIDATE DASHBOARD ────────────────────
const candidateDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    const userObjectId = toObjectId(userId);

    // 1. Resume status
    const totalResumes = await Resume.countDocuments({ userId: userObjectId });
    const processedResumes = await Resume.countDocuments({ userId: userObjectId, isProcessed: true });

    // 2. Applications count
    const totalApplications = await Application.countDocuments({ candidateId: userObjectId });

    // 3. Application status breakdown — FIX: use ObjectId in $match
    const statusBreakdown = await Application.aggregate([
      { $match: { candidateId: userObjectId } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // 4. Match results for recommendations
    const matchResults = await MatchResult.find({ candidateId: userObjectId })
      .sort({ overallScore: -1 });

    const recommendationsCount = matchResults.length;

    // 5. Top matching job
    let topMatch = null;
    if (matchResults.length > 0) {
      const bestMatch = matchResults[0];
      const job = await Job.findById(bestMatch.jobId);
      if (job) {
        topMatch = {
          jobId: job._id,
          title: job.title,
          company: job.company,
          score: bestMatch.overallScore
        };
      }
    }

    // 6. Skills summary
    const profile = await CandidateProfile.findOne({ userId: userObjectId });
    const latestResume = await Resume.findOne({ userId: userObjectId, isProcessed: true })
      .sort({ createdAt: -1 });

    const profileSkills = profile?.skills || [];
    const resumeSkills = latestResume?.parsedData?.skills || [];
    const allSkills = Array.from(new Set([...profileSkills, ...resumeSkills]));

    // 7. Average match score
    let avgMatchScore = 0;
    if (matchResults.length > 0) {
      const totalScore = matchResults.reduce((sum, m) => sum + m.overallScore, 0);
      avgMatchScore = Math.round(totalScore / matchResults.length);
    }

    res.json({
      success: true,
      data: {
        resumeStatus: { total: totalResumes, processed: processedResumes },
        applications: { total: totalApplications, breakdown: statusBreakdown },
        recommendations: recommendationsCount,
        topMatch,
        skills: allSkills,
        avgMatchScore
      }
    });
  } catch (error) {
    console.error('Candidate Dashboard Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error loading dashboard' });
  }
};

// ─── RECRUITER DASHBOARD ────────────────────
const recruiterDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    const userObjectId = toObjectId(userId);

    // 1. Job statistics
    const totalJobs = await Job.countDocuments({ recruiterId: userObjectId });
    const activeJobs = await Job.countDocuments({ recruiterId: userObjectId, isActive: true });
    const inactiveJobs = totalJobs - activeJobs;

    // 2. Get recruiter's job IDs (including inactive for historical data)
    const myJobs = await Job.find({ recruiterId: userObjectId }).select('_id');
    const jobIds = myJobs.map(j => j._id);

    // 3. Application statistics
    const totalApplications = jobIds.length > 0
      ? await Application.countDocuments({ jobId: { $in: jobIds } })
      : 0;

    // 4. Application status breakdown — FIX: only run if jobIds exist
    const statusBreakdown = jobIds.length > 0
      ? await Application.aggregate([
          { $match: { jobId: { $in: jobIds } } },
          { $group: { _id: '$status', count: { $sum: 1 } } }
        ])
      : [];

    // 5. Unique candidates
    const uniqueCandidates = jobIds.length > 0
      ? await Application.distinct('candidateId', { jobId: { $in: jobIds } })
      : [];

    // 6. Average match score
    let avgMatchScore = 0;
    if (totalApplications > 0 && jobIds.length > 0) {
      const avgResult = await Application.aggregate([
        { $match: { jobId: { $in: jobIds } } },
        { $group: { _id: null, avgScore: { $avg: '$matchScore' } } }
      ]);
      avgMatchScore = avgResult.length > 0 ? Math.round(avgResult[0].avgScore) : 0;
    }

    // 7. Top 5 candidates
    const topCandidates = jobIds.length > 0
      ? await Application.aggregate([
          { $match: { jobId: { $in: jobIds } } },
          { $sort: { matchScore: -1 } },
          { $limit: 5 },
          {
            $lookup: {
              from: 'users',
              localField: 'candidateId',
              foreignField: '_id',
              as: 'candidate'
            }
          },
          { $unwind: '$candidate' },
          {
            $lookup: {
              from: 'jobs',
              localField: 'jobId',
              foreignField: '_id',
              as: 'job'
            }
          },
          { $unwind: '$job' },
          {
            $project: {
              candidateName: '$candidate.name',
              candidateEmail: '$candidate.email',
              jobTitle: '$job.title',
              matchScore: 1
            }
          }
        ])
      : [];

    // 8. Applications per job
    const applicationsPerJob = jobIds.length > 0
      ? await Application.aggregate([
          { $match: { jobId: { $in: jobIds } } },
          {
            $lookup: {
              from: 'jobs',
              localField: 'jobId',
              foreignField: '_id',
              as: 'job'
            }
          },
          { $unwind: '$job' },
          { $group: { _id: '$job.title', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 5 }
        ])
      : [];

    res.json({
      success: true,
      data: {
        jobs: { total: totalJobs, active: activeJobs, inactive: inactiveJobs },
        applications: { total: totalApplications, breakdown: statusBreakdown },
        uniqueCandidates: uniqueCandidates.length,
        avgMatchScore,
        topCandidates,
        applicationsPerJob
      }
    });
  } catch (error) {
    console.error('Recruiter Dashboard Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error loading dashboard' });
  }
};

module.exports = { candidateDashboard, recruiterDashboard };