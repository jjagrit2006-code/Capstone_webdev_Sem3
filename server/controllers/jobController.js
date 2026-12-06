const Job = require('../models/Job');
const Company = require('../models/Company');
const Application = require('../models/Application');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const {
  isValidObjectId,
  sanitizeStringArray,
  escapeRegex,
} = require('../utils/validators');

const VALID_TYPES = ['Internship', 'Full-Time', 'Part-Time'];
const VALID_WORK_MODES = ['Remote', 'On-site', 'Hybrid'];
const VALID_STATUSES = ['open', 'closed'];

function validateJobPayload(body, isUpdate = false) {
  const {
    title,
    description,
    type,
    workMode,
    location,
    compensation,
    skills,
    eligibility,
    deadline,
    status,
  } = body;

  if (!isUpdate || title !== undefined) {
    if (!title || typeof title !== 'string' || title.trim().length < 3) {
      throw new AppError('Job title must be at least 3 characters long.', 400);
    }
  }
  if (!isUpdate || description !== undefined) {
    if (!description || typeof description !== 'string' || description.trim().length < 20) {
      throw new AppError('Job description must be at least 20 characters long.', 400);
    }
  }
  if (!isUpdate || type !== undefined) {
    if (!VALID_TYPES.includes(type)) {
      throw new AppError('Job type must be Internship, Full-Time, or Part-Time.', 400);
    }
  }
  if (!isUpdate || workMode !== undefined) {
    if (!VALID_WORK_MODES.includes(workMode)) {
      throw new AppError('Work mode must be Remote, On-site, or Hybrid.', 400);
    }
  }
  if (!isUpdate || location !== undefined) {
    if (!location || typeof location !== 'string' || !location.trim()) {
      throw new AppError('Location is required.', 400);
    }
  }
  if (!isUpdate || deadline !== undefined) {
    const parsed = new Date(deadline);
    if (!deadline || Number.isNaN(parsed.getTime())) {
      throw new AppError('A valid application deadline date is required.', 400);
    }
  }
  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    throw new AppError('Job status must be open or closed.', 400);
  }

  return {
    ...(title !== undefined && { title: title.trim() }),
    ...(description !== undefined && { description: description.trim() }),
    ...(type !== undefined && { type }),
    ...(workMode !== undefined && { workMode }),
    ...(location !== undefined && { location: location.trim() }),
    ...(compensation !== undefined && { compensation: String(compensation).trim() }),
    ...(skills !== undefined && { skills: sanitizeStringArray(skills) }),
    ...(eligibility !== undefined && { eligibility: String(eligibility).trim() }),
    ...(deadline !== undefined && { deadline: new Date(deadline) }),
    ...(status !== undefined && { status }),
  };
}

const getJobs = asyncHandler(async (req, res) => {
  const { search, type, workMode, location, skill, status, companyId } = req.query;

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 9));
  const skip = (page - 1) * limit;

  const filter = {};

  if (status && status !== 'all') {
    if (VALID_STATUSES.includes(status)) {
      filter.status = status;
    }
  } else if (!status) {
    filter.status = 'open';
  }

  if (type && VALID_TYPES.includes(type)) {
    filter.type = type;
  }

  if (workMode && VALID_WORK_MODES.includes(workMode)) {
    filter.workMode = workMode;
  }

  if (location && typeof location === 'string' && location.trim()) {
    filter.location = new RegExp(escapeRegex(location.trim()), 'i');
  }

  if (companyId && isValidObjectId(companyId)) {
    filter.companyId = companyId;
  }

  if (skill && typeof skill === 'string' && skill.trim()) {
    const skillTerms = skill
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (skillTerms.length > 0) {
      filter.skills = {
        $in: skillTerms.map((term) => new RegExp(escapeRegex(term), 'i')),
      };
    }
  }

  if (search && typeof search === 'string' && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [
      { title: regex },
      { description: regex },
      { location: regex },
      { skills: regex },
    ];
  }

  const [jobs, total] = await Promise.all([
    Job.find(filter)
      .populate('companyId', 'name logoUrl location verificationStatus')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Job.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    jobs,
    pagination: {
      total,
      page,
      limit,
      pages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

const getMyJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ postedBy: req.user._id })
    .populate('companyId', 'name logoUrl location verificationStatus')
    .sort({ createdAt: -1 });

  const jobIds = jobs.map((j) => j._id);
  const counts = await Application.aggregate([
    { $match: { jobId: { $in: jobIds } } },
    { $group: { _id: '$jobId', count: { $sum: 1 } } },
  ]);

  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));
  const enriched = jobs.map((job) => ({
    ...job.toJSON(),
    applicantCount: countMap.get(job._id.toString()) || 0,
  }));

  res.status(200).json({
    success: true,
    jobs: enriched,
  });
});

const getJobById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid job ID.', 400);
  }

  const job = await Job.findById(id)
    .populate('companyId', 'name description website logoUrl location verificationStatus')
    .populate('postedBy', 'name');

  if (!job) {
    throw new AppError('Job posting not found.', 404);
  }

  let hasApplied = false;
  let myApplication = null;

  if (req.user && req.user.role === 'candidate') {
    myApplication = await Application.findOne({
      jobId: job._id,
      candidateId: req.user._id,
    }).select('status appliedAt');
    hasApplied = Boolean(myApplication);
  }

  res.status(200).json({
    success: true,
    job,
    hasApplied,
    myApplication,
  });
});

const createJob = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ ownerId: req.user._id });
  if (!company) {
    throw new AppError(
      'Please create your company profile before posting a job or internship.',
      400
    );
  }

  const fields = validateJobPayload(req.body, false);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  if (fields.deadline < startOfToday) {
    throw new AppError('Application deadline cannot be in the past.', 400);
  }

  const job = await Job.create({
    ...fields,
    companyId: company._id,
    postedBy: req.user._id,
    status: fields.status || 'open',
  });

  await job.populate('companyId', 'name logoUrl location verificationStatus');

  res.status(201).json({
    success: true,
    job,
  });
});

const updateJob = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid job ID.', 400);
  }

  const job = await Job.findById(id);
  if (!job) {
    throw new AppError('Job posting not found.', 404);
  }

  const isOwnerOrAdmin = job.postedBy.equals(req.user._id) || req.user.role === 'admin';
  if (!isOwnerOrAdmin) {
    throw new AppError('You do not have permission to update this job posting.', 403);
  }

  const updates = validateJobPayload(req.body, true);
  Object.assign(job, updates);
  await job.save();
  await job.populate('companyId', 'name logoUrl location verificationStatus');

  res.status(200).json({
    success: true,
    job,
  });
});

const deleteJob = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid job ID.', 400);
  }

  const job = await Job.findById(id);
  if (!job) {
    throw new AppError('Job posting not found.', 404);
  }

  const isOwnerOrAdmin = job.postedBy.equals(req.user._id) || req.user.role === 'admin';
  if (!isOwnerOrAdmin) {
    throw new AppError('You do not have permission to delete this job posting.', 403);
  }

  await Application.deleteMany({ jobId: job._id });
  await job.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Job listing deleted successfully.',
  });
});

const getOverviewStats = asyncHandler(async (_req, res) => {
  const [openJobs, internships, fullTimeJobs, verifiedCompanies] = await Promise.all([
    Job.countDocuments({ status: 'open' }),
    Job.countDocuments({ status: 'open', type: 'Internship' }),
    Job.countDocuments({ status: 'open', type: 'Full-Time' }),
    Company.countDocuments({ verificationStatus: 'verified' }),
  ]);

  res.status(200).json({
    success: true,
    stats: {
      openJobs,
      internships,
      fullTimeJobs,
      verifiedCompanies,
    },
  });
});

module.exports = {
  getJobs,
  getMyJobs,
  getJobById,
  getOverviewStats,
  createJob,
  updateJob,
  deleteJob,
};
