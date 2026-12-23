const express = require('express');
const router = express.Router();
const {
  getRecommendations, getRankedCandidates
} = require('../controllers/recommendationController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

// Candidates get recommendations for jobs
router.get('/', protect, authorize('candidate'), getRecommendations);

// Recruiters rank candidates for a specific job ID
router.get('/job/:id/candidates', protect, authorize('recruiter'), getRankedCandidates);

module.exports = router;