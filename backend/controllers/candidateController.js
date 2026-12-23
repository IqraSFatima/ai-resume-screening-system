const CandidateProfile = require('../models/CandidateProfile');
const User = require('../models/User');

// ─── GET PROFILE ────────────────────────────
// @desc    Get candidate profile
// @route   GET /api/candidates/profile
// @access  Private (Candidate)
const getProfile = async (req, res) => {
  try {
    let profile = await CandidateProfile.findOne({ userId: req.user.id });

    if (!profile) {
      // Create profile if it doesn't exist (for seeded users)
      profile = await CandidateProfile.create({
        userId: req.user.id
      });
    }

    // Also get user basic info
    const user = await User.findById(req.user.id);

    res.json({
      success: true,
      data: {
        user: {
          name: user.name,
          email: user.email
        },
        profile
      }
    });
  } catch (error) {
    console.error('GetProfile Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error fetching profile'
    });
  }
};

// ─── UPDATE PROFILE ─────────────────────────
// @desc    Update candidate profile
// @route   PUT /api/candidates/profile
// @access  Private (Candidate)
const updateProfile = async (req, res) => {
  try {
    const {
      phone,
      location,
      summary,
      skills,
      education,
      experience,
      totalExperienceYears,
      highestEducation
    } = req.body;

    // Find or create profile
    let profile = await CandidateProfile.findOne({ userId: req.user.id });

    if (!profile) {
      profile = await CandidateProfile.create({ userId: req.user.id });
    }

    // Update fields (only update provided fields)
    if (phone !== undefined) profile.phone = phone;
    if (location !== undefined) profile.location = location;
    if (summary !== undefined) profile.summary = summary;
    if (skills !== undefined) profile.skills = skills;
    if (education !== undefined) profile.education = education;
    if (experience !== undefined) profile.experience = experience;
    if (totalExperienceYears !== undefined) profile.totalExperienceYears = totalExperienceYears;
    if (highestEducation !== undefined) profile.highestEducation = highestEducation;

    await profile.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { profile }
    });
  } catch (error) {
    console.error('UpdateProfile Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error updating profile'
    });
  }
};

module.exports = { getProfile, updateProfile };