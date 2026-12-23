const express = require('express');
const router = express.Router();
const {
  getMatchExplanation,
  getCandidateResumeSuggestions
} = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.post('/explain-match', protect, getMatchExplanation);
router.get('/resume-suggestions', protect, authorize('candidate'), getCandidateResumeSuggestions);

module.exports = router;