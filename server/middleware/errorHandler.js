const multer = require('multer');
const AppError = require('../utils/AppError');
const env = require('../config/env');

function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details || undefined;

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      const maxMb = Math.round(env.maxResumeSizeBytes / (1024 * 1024));
      message = `File too large. Maximum allowed size is ${maxMb} MB.`;
    } else {
      message = err.message;
    }
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    const errors = Object.values(err.errors).map((item) => item.message);
    message = errors[0] || 'Validation failed';
    details = errors;
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const duplicateFields = Object.keys(err.keyPattern || err.keyValue || {});
    if (duplicateFields.includes('jobId') && duplicateFields.includes('candidateId')) {
      message = 'You have already applied to this position.';
    } else if (duplicateFields.includes('email')) {
      message = 'An account with this email already exists.';
    } else if (duplicateFields.includes('ownerId')) {
      message = 'You already have a registered company profile.';
    } else {
      message = 'Duplicate record conflict.';
    }
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired authentication token.';
  } else if (!(err instanceof AppError) && statusCode === 500) {
    console.error('Unhandled server error:', err);
    if (env.nodeEnv === 'production') {
      message = 'Internal server error';
    }
  }

  const payload = {
    success: false,
    message,
  };
  if (details) {
    payload.details = details;
  }

  res.status(statusCode).json(payload);
}

function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

module.exports = {
  errorHandler,
  notFoundHandler,
};
