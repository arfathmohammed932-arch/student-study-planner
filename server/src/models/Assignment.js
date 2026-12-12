const mongoose = require('mongoose');
const { isValidDateString } = require('../utils/validators');

const assignmentSchema = new mongoose.Schema(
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
    title: {
      type: String,
      required: [true, 'Assignment title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    dueDate: {
      type: String,
      required: [true, 'Due date is required'],
      validate: {
        validator: isValidDateString,
        message: 'Due date must be a valid YYYY-MM-DD date',
      },
    },
    status: {
      type: String,
      enum: ['pending', 'submitted', 'completed'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

assignmentSchema.index({ userId: 1, dueDate: 1 });

assignmentSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Assignment', assignmentSchema);
