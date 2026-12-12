const mongoose = require('mongoose');
const { isValidDateString } = require('../utils/validators');

const todoSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    dueDate: {
      type: String,
      default: null,
      validate: {
        validator: (val) => val === null || val === '' || isValidDateString(val),
        message: 'Due date must be a valid YYYY-MM-DD date',
      },
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

todoSchema.index({ userId: 1, isCompleted: 1, dueDate: 1 });

todoSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Todo', todoSchema);
