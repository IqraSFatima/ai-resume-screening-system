const express = require('express');
const router = express.Router();
const {
  candidateDashboard, recruiterDashboard
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/candidate', protect, authorize('candidate'), candidateDashboard);
router.get('/recruiter', protect, authorize('recruiter'), recruiterDashboard);

module.exports = router;