const mongoose = require('mongoose');
const { isValidDateString, isValidTimeString } = require('../utils/validators');

const examSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      maxlength: [120, 'Subject cannot exceed 120 characters'],
    },
    examDate: {
      type: String,
      required: [true, 'Exam date is required'],
      validate: {
        validator: isValidDateString,
        message: 'Exam date must be a valid YYYY-MM-DD date',
      },
    },
    startTime: {
      type: String,
      default: '',
      validate: {
        validator: isValidTimeString,
        message: 'Start time must be in HH:MM format',
      },
    },
    venue: {
      type: String,
      trim: true,
      default: '',
      maxlength: [190, 'Venue cannot exceed 190 characters'],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

examSchema.index({ userId: 1, examDate: 1, startTime: 1 });

examSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Exam', examSchema);
