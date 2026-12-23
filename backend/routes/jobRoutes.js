const express = require('express');
const router = express.Router();
const {
  getJobs, getJobById, createJob, updateJob, deleteJob
} = require('../controllers/jobController');
const { getJobMatch } = require('../controllers/matchingController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

// Match route for candidates
router.get('/:id/match', protect, authorize('candidate'), getJobMatch);

// Core Job routes
router.get('/', protect, getJobs);
router.get('/:id', protect, getJobById);
router.post('/', protect, authorize('recruiter'), createJob);
router.put('/:id', protect, authorize('recruiter'), updateJob);
router.delete('/:id', protect, authorize('recruiter'), deleteJob);

module.exports = router;