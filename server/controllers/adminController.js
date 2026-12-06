const User = require('../models/User');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { isValidObjectId, escapeRegex } = require('../utils/validators');

const VALID_VERIFICATION_STATUSES = ['pending', 'verified', 'rejected'];

const getStats = asyncHandler(async (_req, res) => {
  const [
    totalUsers,
    activeUsers,
    candidatesCount,
    employersCount,
    totalCompanies,
    pendingCompanies,
    verifiedCompanies,
    totalJobs,
    openJobs,
    totalApplications,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    User.countDocuments({ role: 'candidate' }),
    User.countDocuments({ role: 'employer' }),
    Company.countDocuments(),
    Company.countDocuments({ verificationStatus: 'pending' }),
    Company.countDocuments({ verificationStatus: 'verified' }),
    Job.countDocuments(),
    Job.countDocuments({ status: 'open' }),
    Application.countDocuments(),
  ]);

  res.status(200).json({
    success: true,
    stats: {
      users: {
        total: totalUsers,
        active: activeUsers,
        suspended: totalUsers - activeUsers,
        candidates: candidatesCount,
        employers: employersCount,
      },
      companies: {
        total: totalCompanies,
        pending: pendingCompanies,
        verified: verifiedCompanies,
      },
      jobs: {
        total: totalJobs,
        open: openJobs,
        closed: totalJobs - openJobs,
      },
      applications: {
        total: totalApplications,
      },
    },
  });
});

const getUsers = asyncHandler(async (req, res) => {
  const { search, role } = req.query;
  const filter = {};

  if (role && ['candidate', 'employer', 'admin'].includes(role)) {
    filter.role = role;
  }

  if (search && typeof search === 'string' && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const users = await User.find(filter).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    users,
  });
});

const toggleUserStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid user ID.', 400);
  }

  const user = await User.findById(id);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  if (user._id.equals(req.user._id)) {
    throw new AppError('You cannot suspend your own administrator account.', 400);
  }

  if (typeof req.body.isActive === 'boolean') {
    user.isActive = req.body.isActive;
  } else {
    user.isActive = !user.isActive;
  }

  await user.save();
  res.status(200).json({
    success: true,
    user,
  });
});

const getCompanies = asyncHandler(async (req, res) => {
  const { verificationStatus, search } = req.query;
  const filter = {};

  if (verificationStatus && VALID_VERIFICATION_STATUSES.includes(verificationStatus)) {
    filter.verificationStatus = verificationStatus;
  }

  if (search && typeof search === 'string' && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: regex }, { location: regex }];
  }

  const companies = await Company.find(filter)
    .populate('ownerId', 'name email isActive')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    companies,
  });
});

const verifyCompany = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid company ID.', 400);
  }

  const { verificationStatus } = req.body;
  if (!VALID_VERIFICATION_STATUSES.includes(verificationStatus)) {
    throw new AppError(
      'Verification status must be pending, verified, or rejected.',
      400
    );
  }

  const company = await Company.findById(id);
  if (!company) {
    throw new AppError('Company not found.', 404);
  }

  company.verificationStatus = verificationStatus;
  await company.save();
  await company.populate('ownerId', 'name email isActive');

  await Notification.create({
    userId: company.ownerId._id,
    message: `Your company "${company.name}" verification status was updated to ${verificationStatus}.`,
    type: 'company_verification',
    relatedId: company._id,
  });

  res.status(200).json({
    success: true,
    company,
  });
});

const getAdminJobs = asyncHandler(async (req, res) => {
  const { search, status } = req.query;
  const filter = {};

  if (status && ['open', 'closed'].includes(status)) {
    filter.status = status;
  }
  if (search && typeof search === 'string' && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: regex }, { location: regex }];
  }

  const jobs = await Job.find(filter)
    .populate('companyId', 'name verificationStatus')
    .populate('postedBy', 'name email')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    jobs,
  });
});

const deleteJobAsAdmin = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid job ID.', 400);
  }

  const job = await Job.findById(id);
  if (!job) {
    throw new AppError('Job posting not found.', 404);
  }

  await Application.deleteMany({ jobId: job._id });
  await Notification.create({
    userId: job.postedBy,
    message: `Your job posting "${job.title}" was removed during platform moderation.`,
    type: 'job_moderation',
    relatedId: null,
  });
  await job.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Job listing removed successfully.',
  });
});

module.exports = {
  getStats,
  getUsers,
  toggleUserStatus,
  getCompanies,
  verifyCompany,
  getAdminJobs,
  deleteJobAsAdmin,
};
