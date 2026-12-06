const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      minlength: [2, 'Company name must be at least 2 characters'],
      maxlength: [140, 'Company name cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Company description is required'],
      trim: true,
      minlength: [10, 'Company description must be at least 10 characters'],
      maxlength: [3000, 'Company description cannot exceed 3000 characters'],
    },
    website: {
      type: String,
      trim: true,
      default: '',
    },
    logoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [140, 'Location cannot exceed 140 characters'],
      default: '',
    },
    verificationStatus: {
      type: String,
      enum: {
        values: ['pending', 'verified', 'rejected'],
        message: 'Verification status must be pending, verified, or rejected',
      },
      default: 'pending',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

companySchema.index({ verificationStatus: 1, createdAt: -1 });
companySchema.index({ name: 1 });

module.exports = mongoose.model('Company', companySchema);
