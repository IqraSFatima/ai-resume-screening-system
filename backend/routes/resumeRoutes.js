const express = require('express');
const router = express.Router();
const {
  uploadResume, getResumes, getResumeById, analyzeResume, downloadResume
} = require('../controllers/resumeController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const upload = require('../config/multer');

router.post('/upload', protect, authorize('candidate'), upload.single('resume'), uploadResume);
router.get('/', protect, authorize('candidate'), getResumes);
router.get('/:id', protect, getResumeById); // Both roles can access (with logic inside)
router.get('/:id/download', protect, downloadResume); // Both roles can download
router.post('/:id/analyze', protect, authorize('candidate'), analyzeResume);

module.exports = router;