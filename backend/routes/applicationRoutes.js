const express = require('express');
const router = express.Router();
const {
  applyForJob, getApplications, updateStatus
} = require('../controllers/applicationController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

// Candidates submit applications / Recruiters and Candidates retrieve them
router.post('/', protect, authorize('candidate'), applyForJob);
router.get('/', protect, getApplications);

// Recruiters update application pipeline stage
router.put('/:id/status', protect, authorize('recruiter'), updateStatus);

module.exports = router;