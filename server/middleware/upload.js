const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const env = require('../config/env');
const AppError = require('../utils/AppError');

const resumesDir = path.resolve(__dirname, '../uploads/resumes');
fs.mkdirSync(resumesDir, { recursive: true });

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    cb(null, resumesDir);
  },
  filename(_req, _file, cb) {
    const uniqueName = `${Date.now()}-${crypto.randomUUID()}.pdf`;
    cb(null, uniqueName);
  },
});

function pdfFileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const isPdfMime = file.mimetype === 'application/pdf';

  if (ext !== '.pdf' || !isPdfMime) {
    return cb(new AppError('Only PDF files (.pdf) are allowed for resume uploads.', 400));
  }
  cb(null, true);
}

const uploadResumeMiddleware = multer({
  storage,
  fileFilter: pdfFileFilter,
  limits: {
    fileSize: env.maxResumeSizeBytes,
    files: 1,
  },
});

function verifyPdfSignature(filePath) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const header = Buffer.alloc(5);
    const bytesRead = fs.readSync(fd, header, 0, 5, 0);
    if (bytesRead < 5 || header.toString('ascii') !== '%PDF-') {
      throw new AppError('Uploaded file is not a valid PDF document.', 400);
    }
  } finally {
    fs.closeSync(fd);
  }
}

module.exports = {
  uploadResumeMiddleware,
  verifyPdfSignature,
  resumesDir,
};
