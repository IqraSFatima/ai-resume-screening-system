const Resume = require('../models/Resume');
const Application = require('../models/Application');
const Job = require('../models/Job');
const fs = require('fs');
const path = require('path');
const { callAI } = require('../services/aiService');

// ─── UPLOAD RESUME ──────────────────────────
const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a resume file (PDF)'
      });
    }

    const resume = await Resume.create({
      userId: req.user.id,
      originalName: req.file.originalname,
      fileName: req.file.filename,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      extractedText: '',
      isProcessed: false
    });

    let extractedText = '';
    let parsedData = { skills: [], education: [], experience: [], summary: '' };

    try {
      const fileBuffer = fs.readFileSync(req.file.path);
      const FormData = require('form-data');
      const formData = new FormData();
      formData.append('file', fileBuffer, {
        filename: req.file.originalname,
        contentType: req.file.mimetype
      });

      const aiResponse = await callAI('/api/parse-resume', formData, true);

      extractedText = aiResponse.extracted_text || '';
      parsedData = aiResponse.parsed_data || parsedData;

      resume.extractedText = extractedText;
      resume.parsedData = parsedData;
      resume.isProcessed = true;
      await resume.save();
    } catch (aiError) {
      console.error('AI Service Error:', aiError.message);
      resume.extractedText = '';
      resume.isProcessed = false;
      await resume.save();
    }

    // FIX: Return _id (not id) to keep consistency with MongoDB
    res.status(201).json({
      success: true,
      message: 'Resume uploaded successfully',
      data: {
        resume: {
          _id: resume._id,
          id: resume._id,
          originalName: resume.originalName,
          fileName: resume.fileName,
          fileSize: resume.fileSize,
          isProcessed: resume.isProcessed,
          extractedText: resume.extractedText.substring(0, 500) + (resume.extractedText.length > 500 ? '...' : ''),
          parsedData: resume.parsedData,
          createdAt: resume.createdAt
        }
      }
    });
  } catch (error) {
    console.error('Upload Error:', error.message);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({
      success: false,
      message: 'Server error during resume upload'
    });
  }
};

// ─── GET ALL RESUMES (Candidate's own) ──────
const getResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .select('-extractedText');

    res.json({
      success: true,
      count: resumes.length,
      data: { resumes }
    });
  } catch (error) {
    console.error('GetResumes Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error fetching resumes'
    });
  }
};

// ─── GET SINGLE RESUME (Now supports Recruiter) ───
const getResumeById = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id).populate('userId', 'name email');

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Candidates can only view their own resumes
    if (req.user.role === 'candidate') {
      if (resume.userId._id.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to view this resume'
        });
      }
    }

    // Recruiters can view resumes only if a candidate has applied to their job
    if (req.user.role === 'recruiter') {
      const application = await Application.findOne({
        resumeId: resume._id
      }).populate('jobId');

      if (!application) {
        return res.status(403).json({
          success: false,
          message: 'This candidate has not applied to any job. You cannot view this resume.'
        });
      }

      const job = application.jobId;
      if (!job || job.recruiterId.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only view resumes for candidates applied to your jobs'
        });
      }
    }

    res.json({
      success: true,
      data: { resume }
    });
  } catch (error) {
    console.error('GetResumeById Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error fetching resume'
    });
  }
};

// ─── DOWNLOAD RESUME FILE ─────────────────
const downloadResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    // Authorization check (same as getResumeById)
    if (req.user.role === 'candidate') {
      if (resume.userId.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }
    }

    if (req.user.role === 'recruiter') {
      const application = await Application.findOne({ resumeId: resume._id }).populate('jobId');
      if (!application || application.jobId.recruiterId.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }
    }

    if (!fs.existsSync(resume.filePath)) {
      return res.status(404).json({ success: false, message: 'File not found on server' });
    }

    res.download(resume.filePath, resume.originalName);
  } catch (error) {
    console.error('Download Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── ANALYZE RESUME (Re-process) ────────────
const analyzeResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    if (resume.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (!fs.existsSync(resume.filePath)) {
      return res.status(404).json({ success: false, message: 'Resume file not found on server' });
    }

    const fileBuffer = fs.readFileSync(resume.filePath);
    const FormData = require('form-data');
    const formData = new FormData();
    formData.append('file', fileBuffer, {
      filename: resume.originalName,
      contentType: resume.mimeType
    });

    const aiResponse = await callAI('/api/parse-resume', formData, true);

    resume.extractedText = aiResponse.extracted_text || '';
    resume.parsedData = aiResponse.parsed_data || {};
    resume.isProcessed = true;
    await resume.save();

    res.json({
      success: true,
      message: 'Resume analyzed successfully',
      data: { resume }
    });
  } catch (error) {
    console.error('Analyze Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'AI analysis failed: ' + error.message
    });
  }
};

module.exports = { uploadResume, getResumes, getResumeById, analyzeResume, downloadResume };