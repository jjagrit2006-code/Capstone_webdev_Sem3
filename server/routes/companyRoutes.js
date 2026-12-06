const express = require('express');
const {
  getMyCompany,
  createCompany,
  updateCompany,
  getCompanyById,
} = require('../controllers/companyController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/my-company', protect, authorize('employer'), getMyCompany);
router.post('/', protect, authorize('employer'), createCompany);
router.put('/:id', protect, authorize('employer'), updateCompany);
router.get('/:id', getCompanyById);

module.exports = router;
