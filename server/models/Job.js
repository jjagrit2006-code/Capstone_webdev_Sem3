const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      minlength: [20, 'Description must be at least 20 characters'],
      maxlength: [6000, 'Description cannot exceed 6000 characters'],
    },
    type: {
      type: String,
      enum: {
        values: ['Internship', 'Full-Time', 'Part-Time'],
        message: 'Job type must be Internship, Full-Time, or Part-Time',
      },
      required: [true, 'Job type is required'],
    },
    workMode: {
      type: String,
      enum: {
        values: ['Remote', 'On-site', 'Hybrid'],
        message: 'Work mode must be Remote, On-site, or Hybrid',
      },
      required: [true, 'Work mode is required'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [140, 'Location cannot exceed 140 characters'],
    },
    compensation: {
      type: String,
      trim: true,
      maxlength: [120, 'Compensation cannot exceed 120 characters'],
      default: 'Competitive',
    },
    skills: {
      type: [String],
      default: [],
    },
    eligibility: {
      type: String,
      trim: true,
      maxlength: [1000, 'Eligibility cannot exceed 1000 characters'],
      default: '',
    },
    deadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    status: {
      type: String,
      enum: {
        values: ['open', 'closed'],
        message: 'Status must be open or closed',
      },
      default: 'open',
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

jobSchema.index({ status: 1, deadline: 1, createdAt: -1 });
jobSchema.index({ type: 1, workMode: 1 });
jobSchema.index({ companyId: 1 });
jobSchema.index({ postedBy: 1 });
jobSchema.index({ skills: 1 });

module.exports = mongoose.model('Job', jobSchema);
