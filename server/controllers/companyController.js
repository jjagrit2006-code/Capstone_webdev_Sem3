const Company = require('../models/Company');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { isValidObjectId, isValidHttpUrl } = require('../utils/validators');

function validateCompanyPayload(body, isUpdate = false) {
  const { name, description, website, logoUrl, location } = body;

  if (!isUpdate || name !== undefined) {
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      throw new AppError('Company name must be at least 2 characters long.', 400);
    }
  }
  if (!isUpdate || description !== undefined) {
    if (!description || typeof description !== 'string' || description.trim().length < 10) {
      throw new AppError('Company description must be at least 10 characters long.', 400);
    }
  }
  if (website && !isValidHttpUrl(website)) {
    throw new AppError('Website must be a valid http:// or https:// URL.', 400);
  }
  if (logoUrl && !isValidHttpUrl(logoUrl)) {
    throw new AppError('Logo URL must be a valid http:// or https:// URL.', 400);
  }

  return {
    ...(name !== undefined && { name: name.trim() }),
    ...(description !== undefined && { description: description.trim() }),
    ...(website !== undefined && { website: String(website).trim() }),
    ...(logoUrl !== undefined && { logoUrl: String(logoUrl).trim() }),
    ...(location !== undefined && { location: String(location).trim() }),
  };
}

const getMyCompany = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ ownerId: req.user._id });
  res.status(200).json({
    success: true,
    company: company || null,
  });
});

const createCompany = asyncHandler(async (req, res) => {
  const existing = await Company.findOne({ ownerId: req.user._id });
  if (existing) {
    throw new AppError('You already have a registered company profile.', 409);
  }

  const fields = validateCompanyPayload(req.body, false);
  const company = await Company.create({
    ...fields,
    ownerId: req.user._id,
    verificationStatus: 'pending',
  });

  res.status(201).json({
    success: true,
    company,
  });
});

const updateCompany = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid company ID.', 400);
  }

  const company = await Company.findById(id);
  if (!company) {
    throw new AppError('Company not found.', 404);
  }

  if (!company.ownerId.equals(req.user._id)) {
    throw new AppError('You do not have permission to update this company.', 403);
  }

  const updates = validateCompanyPayload(req.body, true);
  Object.assign(company, updates);
  await company.save();

  res.status(200).json({
    success: true,
    company,
  });
});

const getCompanyById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid company ID.', 400);
  }

  const company = await Company.findById(id).populate('ownerId', 'name');
  if (!company) {
    throw new AppError('Company not found.', 404);
  }

  res.status(200).json({
    success: true,
    company,
  });
});

module.exports = {
  getMyCompany,
  createCompany,
  updateCompany,
  getCompanyById,
};
