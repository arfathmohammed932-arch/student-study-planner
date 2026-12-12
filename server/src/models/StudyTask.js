const mongoose = require('mongoose');
const { isValidDateString, isValidTimeString } = require('../utils/validators');

const studyTaskSchema = new mongoose.Schema(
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
    topic: {
      type: String,
      trim: true,
      default: '',
      maxlength: [200, 'Topic cannot exceed 200 characters'],
    },
    studyDate: {
      type: String,
      required: [true, 'Study date is required'],
      validate: {
        validator: isValidDateString,
        message: 'Study date must be a valid YYYY-MM-DD date',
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
    endTime: {
      type: String,
      default: '',
      validate: {
        validator: isValidTimeString,
        message: 'End time must be in HH:MM format',
      },
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'completed'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

studyTaskSchema.index({ userId: 1, studyDate: 1, startTime: 1 });

studyTaskSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('StudyTask', studyTaskSchema);
