const mongoose = require('mongoose');

const candidateProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true // One profile per user
    },
    phone: {
      type: String,
      trim: true,
      default: ''
    },
    location: {
      type: String,
      trim: true,
      default: ''
    },
    summary: {
      type: String,
      trim: true,
      maxlength: [1000, 'Summary cannot exceed 1000 characters'],
      default: ''
    },
    skills: {
      type: [String],
      default: []
    },
    education: [
      {
        degree: { type: String, trim: true, default: '' },
        institution: { type: String, trim: true, default: '' },
        year: { type: String, trim: true, default: '' },
        grade: { type: String, trim: true, default: '' }
      }
    ],
    experience: [
      {
        title: { type: String, trim: true, default: '' },
        company: { type: String, trim: true, default: '' },
        years: { type: Number, min: 0, default: 0 },
        description: { type: String, trim: true, default: '' }
      }
    ],
    totalExperienceYears: {
      type: Number,
      min: 0,
      default: 0
    },
    highestEducation: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Index for searching candidates
candidateProfileSchema.index({ skills: 1 });
candidateProfileSchema.index({ location: 1 });

module.exports = mongoose.model('CandidateProfile', candidateProfileSchema);