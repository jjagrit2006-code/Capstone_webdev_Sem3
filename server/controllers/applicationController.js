const Application = require('../models/Application');
const Job = require('../models/Job');
const CandidateProfile = require('../models/CandidateProfile');
const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { isValidObjectId, isValidResumeReference } = require('../utils/validators');

const VALID_APPLICATION_STATUSES = ['Applied', 'Shortlisted', 'Interview', 'Rejected'];

const applyToJob = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid job ID.', 400);
  }

  const job = await Job.findById(id);
  if (!job) {
    throw new AppError('Job posting not found.', 404);
  }

  if (job.status !== 'open') {
    throw new AppError('Applications are closed for this position.', 400);
  }

  if (new Date(job.deadline) < new Date()) {
    throw new AppError('The application deadline for this position has passed.', 400);
  }

  const existing = await Application.findOne({
    jobId: job._id,
    candidateId: req.user._id,
  });
  if (existing) {
    throw new AppError('You have already applied to this position.', 409);
  }

  const profile = await CandidateProfile.findOne({ userId: req.user._id });
  const providedResume =
    typeof req.body.resumeSnapshot === 'string' ? req.body.resumeSnapshot.trim() : '';

  if (providedResume && !isValidResumeReference(providedResume)) {
    throw new AppError('Please provide a valid http(s) resume link.', 400);
  }

  const resumeSnapshot = providedResume || profile?.resumeUrl || '';
  if (!resumeSnapshot) {
    throw new AppError(
      'Please upload or link your resume in your Candidate Profile before applying.',
      400
    );
  }

  const coverLetter =
    typeof req.body.coverLetter === 'string' ? req.body.coverLetter.trim() : '';

  const application = await Application.create({
    jobId: job._id,
    candidateId: req.user._id,
    resumeSnapshot,
    coverLetter,
    status: 'Applied',
  });

  await Notification.create({
    userId: job.postedBy,
    message: `${req.user.name} applied for "${job.title}".`,
    type: 'new_application',
    relatedId: job._id,
  });

  res.status(201).json({
    success: true,
    application,
  });
});

const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ candidateId: req.user._id })
    .populate({
      path: 'jobId',
      select: 'title type workMode location compensation deadline status companyId',
      populate: {
        path: 'companyId',
        select: 'name logoUrl location verificationStatus',
      },
    })
    .sort({ appliedAt: -1 });

  res.status(200).json({
    success: true,
    applications,
  });
});

const getJobApplicants = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid job ID.', 400);
  }

  const job = await Job.findById(id).populate('companyId', 'name');
  if (!job) {
    throw new AppError('Job posting not found.', 404);
  }

  const isOwnerOrAdmin = job.postedBy.equals(req.user._id) || req.user.role === 'admin';
  if (!isOwnerOrAdmin) {
    throw new AppError('You do not have permission to view applicants for this job.', 403);
  }

  const applications = await Application.find({ jobId: job._id })
    .populate('candidateId', 'name email isActive')
    .sort({ appliedAt: -1 });

  const candidateIds = applications
    .map((app) => app.candidateId?._id)
    .filter(Boolean);

  const profiles = await CandidateProfile.find({
    userId: { $in: candidateIds },
  });
  const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));

  const applicants = applications.map((app) => {
    const candidateIdStr = app.candidateId?._id?.toString();
    return {
      ...app.toJSON(),
      candidateProfile: candidateIdStr ? profileMap.get(candidateIdStr) || null : null,
    };
  });

  res.status(200).json({
    success: true,
    job,
    applicants,
  });
});

const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid application ID.', 400);
  }

  const { status, recruiterNotes } = req.body;

  if (status !== undefined && !VALID_APPLICATION_STATUSES.includes(status)) {
    throw new AppError(
      'Status must be Applied, Shortlisted, Interview, or Rejected.',
      400
    );
  }

  const application = await Application.findById(id).populate('jobId', 'title postedBy');
  if (!application) {
    throw new AppError('Application not found.', 404);
  }

  const job = application.jobId;
  if (!job) {
    throw new AppError('Associated job posting no longer exists.', 404);
  }

  const isOwnerOrAdmin = job.postedBy.equals(req.user._id) || req.user.role === 'admin';
  if (!isOwnerOrAdmin) {
    throw new AppError('You do not have permission to update this application.', 403);
  }

  const previousStatus = application.status;
  if (status !== undefined) {
    application.status = status;
  }
  if (recruiterNotes !== undefined) {
    application.recruiterNotes = String(recruiterNotes).trim();
  }

  await application.save();

  if (status !== undefined && status !== previousStatus) {
    await Notification.create({
      userId: application.candidateId,
      message: `Your application for "${job.title}" was updated to ${status}.`,
      type: 'application_status',
      relatedId: application._id,
    });
  }

  res.status(200).json({
    success: true,
    application,
  });
});

module.exports = {
  applyToJob,
  getMyApplications,
  getJobApplicants,
  updateApplicationStatus,
};
