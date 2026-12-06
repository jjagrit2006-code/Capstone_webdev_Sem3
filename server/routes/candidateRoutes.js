const express = require('express');
const {
  getProfile,
  updateProfile,
  uploadResume,
} = require('../controllers/candidateController');
const { protect, authorize } = require('../middleware/auth');
const { uploadResumeMiddleware } = require('../middleware/upload');

const router = express.Router();

router.use(protect, authorize('candidate'));

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/resume', uploadResumeMiddleware.single('resume'), uploadResume);

module.exports = router;
