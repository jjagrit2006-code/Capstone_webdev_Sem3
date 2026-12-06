const express = require('express');
const {
  getStats,
  getUsers,
  toggleUserStatus,
  getCompanies,
  verifyCompany,
  getAdminJobs,
  deleteJobAsAdmin,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.patch('/users/:id/status', toggleUserStatus);
router.get('/companies', getCompanies);
router.patch('/companies/:id/verify', verifyCompany);
router.get('/jobs', getAdminJobs);
router.delete('/jobs/:id', deleteJobAsAdmin);

module.exports = router;
