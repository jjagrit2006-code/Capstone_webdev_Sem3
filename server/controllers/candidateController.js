const fs = require('fs');
const path = require('path');
const CandidateProfile = require('../models/CandidateProfile');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyPdfSignature, resumesDir } = require('../middleware/upload');
const {
  isValidHttpUrl,
  isValidResumeReference,
  sanitizeStringArray,
} = require('../utils/validators');

function removeLocalResumeIfOwned(resumeUrl) {
  if (!resumeUrl || !resumeUrl.startsWith('/uploads/resumes/')) return;
  const filename = path.basename(resumeUrl);
  const fullPath = path.join(resumesDir, filename);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}

const getProfile = asyncHandler(async (req, res) => {
  let profile = await CandidateProfile.findOne({ userId: req.user._id }).populate(
    'userId',
    'name email role isActive'
  );

  if (!profile) {
    profile = await CandidateProfile.create({ userId: req.user._id });
    profile = await CandidateProfile.findById(profile._id).populate(
      'userId',
      'name email role isActive'
    );
  }

  res.status(200).json({
    success: true,
    profile,
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { headline, education, skills, experience, resumeUrl, links } = req.body;

  let profile = await CandidateProfile.findOne({ userId: req.user._id });
  if (!profile) {
    profile = new CandidateProfile({ userId: req.user._id });
  }

  if (headline !== undefined) {
    profile.headline = typeof headline === 'string' ? headline.trim() : '';
  }

  if (skills !== undefined) {
    profile.skills = sanitizeStringArray(skills);
  }

  if (education !== undefined) {
    if (!Array.isArray(education)) {
      throw new AppError('Education must be an array of entries.', 400);
    }
    profile.education = education.map((entry) => {
      if (!entry.institution || !entry.degree) {
        throw new AppError('Each education entry requires institution and degree.', 400);
      }
      return {
        institution: String(entry.institution).trim(),
        degree: String(entry.degree).trim(),
        fieldOfStudy: entry.fieldOfStudy ? String(entry.fieldOfStudy).trim() : '',
        startYear: entry.startYear ? Number(entry.startYear) : undefined,
        endYear: entry.endYear ? Number(entry.endYear) : undefined,
        grade: entry.grade ? String(entry.grade).trim() : '',
      };
    });
  }

  if (experience !== undefined) {
    if (!Array.isArray(experience)) {
      throw new AppError('Experience must be an array of entries.', 400);
    }
    profile.experience = experience.map((entry) => {
      if (!entry.title || !entry.company) {
        throw new AppError('Each experience entry requires title and company.', 400);
      }
      return {
        title: String(entry.title).trim(),
        company: String(entry.company).trim(),
        startDate: entry.startDate ? new Date(entry.startDate) : undefined,
        endDate: entry.current ? undefined : entry.endDate ? new Date(entry.endDate) : undefined,
        current: Boolean(entry.current),
        description: entry.description ? String(entry.description).trim() : '',
      };
    });
  }

  if (resumeUrl !== undefined) {
    const trimmed = typeof resumeUrl === 'string' ? resumeUrl.trim() : '';
    if (trimmed && !isValidResumeReference(trimmed)) {
      throw new AppError('Resume URL must be a valid http(s) URL or uploaded file path.', 400);
    }
    profile.resumeUrl = trimmed;
  }

  if (links !== undefined) {
    const nextLinks = {
      github: links.github ? String(links.github).trim() : '',
      linkedin: links.linkedin ? String(links.linkedin).trim() : '',
      portfolio: links.portfolio ? String(links.portfolio).trim() : '',
    };

    for (const [key, url] of Object.entries(nextLinks)) {
      if (url && !isValidHttpUrl(url)) {
        throw new AppError(`Invalid ${key} URL. Must start with http:// or https://.`, 400);
      }
    }
    profile.links = nextLinks;
  }

  await profile.save();
  await profile.populate('userId', 'name email role isActive');

  res.status(200).json({
    success: true,
    profile,
  });
});

const uploadResume = asyncHandler(async (req, res) => {
  let profile = await CandidateProfile.findOne({ userId: req.user._id });
  if (!profile) {
    profile = new CandidateProfile({ userId: req.user._id });
  }

  if (req.file) {
    try {
      verifyPdfSignature(req.file.path);
    } catch (err) {
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      throw err;
    }

    removeLocalResumeIfOwned(profile.resumeUrl);
    profile.resumeUrl = `/uploads/resumes/${req.file.filename}`;
    await profile.save();
    await profile.populate('userId', 'name email role isActive');

    return res.status(200).json({
      success: true,
      resumeUrl: profile.resumeUrl,
      profile,
    });
  }

  if (req.body.resumeUrl) {
    const trimmed = String(req.body.resumeUrl).trim();
    if (!isValidResumeReference(trimmed)) {
      throw new AppError('Please provide a valid http(s) resume URL.', 400);
    }
    removeLocalResumeIfOwned(profile.resumeUrl);
    profile.resumeUrl = trimmed;
    await profile.save();
    await profile.populate('userId', 'name email role isActive');

    return res.status(200).json({
      success: true,
      resumeUrl: profile.resumeUrl,
      profile,
    });
  }

  throw new AppError('Please upload a PDF file or provide a valid resume URL.', 400);
});

module.exports = {
  getProfile,
  updateProfile,
  uploadResume,
};
