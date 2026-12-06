const express = require('express');
const {
  getJobs,
  getMyJobs,
  getJobById,
  getOverviewStats,
  createJob,
  updateJob,
  deleteJob,
} = require('../controllers/jobController');
const {
  applyToJob,
  getJobApplicants,
} = require('../controllers/applicationController');
const { protect, optionalAuth, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/overview', getOverviewStats);
router.get('/mine', protect, authorize('employer'), getMyJobs);
router.get('/', getJobs);
router.get('/:id', optionalAuth, getJobById);

router.post('/', protect, authorize('employer'), createJob);
router.put('/:id', protect, authorize('employer', 'admin'), updateJob);
router.delete('/:id', protect, authorize('employer', 'admin'), deleteJob);

router.post('/:id/apply', protect, authorize('candidate'), applyToJob);
router.get('/:id/applicants', protect, authorize('employer', 'admin'), getJobApplicants);

module.exports = router;
