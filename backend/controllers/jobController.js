const Job = require('../models/Job');

// ─── GET ALL JOBS (Enhanced Search & Filter) ─
// @desc    Get jobs with search, skill filter, experience range, education, location, type, sort
// @route   GET /api/jobs
// @access  Private (Candidate & Recruiter)
const getJobs = async (req, res) => {
  try {
    const {
      search,
      skills,
      location,
      employmentType,
      education,
      experienceMin,
      experienceMax,
      activeOnly,
      sortBy,
      sortOrder
    } = req.query;

    const query = {};

    // Active jobs filter
    if (activeOnly === 'true' || req.user.role === 'candidate') {
      query.isActive = true;
    }

    // Keyword search (title, company, description)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Skill filter — jobs that require ANY of the provided skills
    if (skills) {
      const skillArray = skills.split(',').map(s => s.trim()).filter(s => s.length > 0);
      if (skillArray.length > 0) {
        query.requiredSkills = {
          $in: skillArray.map(s => new RegExp(s, 'i'))
        };
      }
    }

    // Location filter (partial match)
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    // Employment type filter (exact match)
    if (employmentType) {
      query.employmentType = employmentType;
    }

    // Education filter (exact match)
    if (education) {
      query.education = { $regex: education, $options: 'i' };
    }

    // Experience range filter
    if (experienceMin !== undefined && experienceMin !== '') {
      query.experienceMax = { $gte: Number(experienceMin) };
    }
    if (experienceMax !== undefined && experienceMax !== '') {
      query.experienceMin = { $lte: Number(experienceMax) };
    }

    // Sorting
    let sortOptions = { createdAt: -1 }; // Default: newest first
    if (sortBy) {
      const order = sortOrder === 'asc' ? 1 : -1;
      switch (sortBy) {
        case 'title':
          sortOptions = { title: order };
          break;
        case 'experience':
          sortOptions = { experienceMin: order };
          break;
        case 'date':
          sortOptions = { createdAt: order };
          break;
        default:
          sortOptions = { createdAt: -1 };
      }
    }

    const jobs = await Job.find(query)
      .populate('recruiterId', 'name email')
      .sort(sortOptions);

    res.json({
      success: true,
      count: jobs.length,
      filters: {
        search: search || null,
        skills: skills || null,
        location: location || null,
        employmentType: employmentType || null,
        education: education || null,
        experienceMin: experienceMin || null,
        experienceMax: experienceMax || null,
        sortBy: sortBy || 'date',
        sortOrder: sortOrder || 'desc'
      },
      data: { jobs }
    });
  } catch (error) {
    console.error('GetJobs Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error fetching jobs'
    });
  }
};

// ─── GET SINGLE JOB ─────────────────────────
const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('recruiterId', 'name email');

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    res.json({
      success: true,
      data: { job }
    });
  } catch (error) {
    console.error('GetJobById Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error fetching job details'
    });
  }
};

// ─── CREATE JOB ─────────────────────────────
const createJob = async (req, res) => {
  try {
    const {
      title, company, description, requiredSkills, preferredSkills,
      experienceMin, experienceMax, education, location, employmentType
    } = req.body;

    if (!title || !company || !description || !requiredSkills) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, company, description, and required skills'
      });
    }

    const formatSkills = (skills) => {
      if (Array.isArray(skills)) return skills;
      if (typeof skills === 'string') {
        return skills.split(',').map(s => s.trim()).filter(s => s.length > 0);
      }
      return [];
    };

    const reqSkillsArray = formatSkills(requiredSkills);
    if (reqSkillsArray.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one required skill is needed'
      });
    }

    const job = await Job.create({
      recruiterId: req.user.id,
      title: title.trim(),
      company: company.trim(),
      description: description.trim(),
      requiredSkills: reqSkillsArray,
      preferredSkills: formatSkills(preferredSkills),
      experienceMin: Number(experienceMin) || 0,
      experienceMax: Number(experienceMax) || 20,
      education: education ? education.trim() : 'Bachelors',
      location: location ? location.trim() : 'Remote',
      employmentType: employmentType || 'full-time',
      isActive: true
    });

    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      data: { job }
    });
  } catch (error) {
    console.error('CreateJob Error:', error.message);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error creating job'
    });
  }
};

// ─── UPDATE JOB ─────────────────────────────
const updateJob = async (req, res) => {
  try {
    let job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    if (job.recruiterId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this job' });
    }

    const formatSkills = (skills) => {
      if (Array.isArray(skills)) return skills;
      if (typeof skills === 'string') {
        return skills.split(',').map(s => s.trim()).filter(s => s.length > 0);
      }
      return undefined;
    };

    const updates = { ...req.body };
    if (updates.requiredSkills) updates.requiredSkills = formatSkills(updates.requiredSkills);
    if (updates.preferredSkills) updates.preferredSkills = formatSkills(updates.preferredSkills);

    job = await Job.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    res.json({ success: true, message: 'Job updated successfully', data: { job } });
  } catch (error) {
    console.error('UpdateJob Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating job' });
  }
};

// ─── DELETE / DEACTIVATE JOB ────────────────
// FIX: Soft-delete to preserve job data for existing applications
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (job.recruiterId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this job posting'
      });
    }

    // Check if there are existing applications
    const applicationCount = await Application.countDocuments({ jobId: job._id });

    if (applicationCount > 0) {
      // Soft delete: keep the job but mark inactive
      job.isActive = false;
      await job.save();

      res.json({
        success: true,
        message: `Job deactivated (soft-deleted). ${applicationCount} existing application(s) preserved.`,
        data: { job }
      });
    } else {
      // No applications — safe to hard delete
      await Job.findByIdAndDelete(req.params.id);

      res.json({
        success: true,
        message: 'Job posting permanently deleted'
      });
    }
  } catch (error) {
    console.error('DeleteJob Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error deleting job'
    });
  }
};

module.exports = { getJobs, getJobById, createJob, updateJob, deleteJob };