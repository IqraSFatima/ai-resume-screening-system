const mongoose = require('mongoose');

const matchResultSchema = new mongoose.Schema(
  {
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume'
    },
    overallScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    skillScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    experienceScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    educationScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    textSimilarity: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    matchedSkills: {
      type: [String],
      default: []
    },
    missingSkills: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true
  }
);

// Compound index for quick lookups
matchResultSchema.index({ candidateId: 1, jobId: 1 });
matchResultSchema.index({ jobId: 1, overallScore: -1 }); // For ranking candidates
matchResultSchema.index({ candidateId: 1, overallScore: -1 }); // For ranking jobs

module.exports = mongoose.model('MatchResult', matchResultSchema);