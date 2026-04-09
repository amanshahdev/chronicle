/**
 * models/Task.js - Task Schema
 * 
 * WHAT: Defines the MongoDB schema for tasks.
 * HOW:  Mongoose schema linked to User via ObjectId ref; includes priority, category, deadline.
 * WHY:  Stores all task data with relationships for per-user queries and analytics.
 */

const mongoose = require('mongoose');

const SubtaskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date },
});

const TaskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [1, 'Title cannot be empty'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    category: {
      type: String,
      enum: ['Work', 'Study', 'Personal', 'Health', 'Finance', 'Other'],
      default: 'Personal',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['Todo', 'In Progress', 'Completed', 'Cancelled'],
      default: 'Todo',
    },
    deadline: {
      type: Date,
      default: null,
    },
    estimatedTime: {
      type: Number, // minutes
      default: 30,
      min: 1,
      max: 1440,
    },
    actualTime: {
      type: Number, // minutes
      default: null,
    },
    subtasks: [SubtaskSchema],
    tags: [{
      type: String,
      trim: true,
      maxlength: 30,
    }],
    completedAt: {
      type: Date,
      default: null,
    },
    scheduledDate: {
      type: Date,
      default: null,
    },
    isRecurring: {
      type: Boolean,
      default: false,
    },
    recurringPattern: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', null],
      default: null,
    },
    aiGenerated: {
      type: Boolean,
      default: false,
    },
    aiPlanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AIPlan',
      default: null,
    },
    notes: {
      type: String,
      maxlength: 2000,
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
TaskSchema.index({ user: 1, status: 1 });
TaskSchema.index({ user: 1, deadline: 1 });
TaskSchema.index({ user: 1, category: 1 });
TaskSchema.index({ user: 1, createdAt: -1 });

// ─── Virtual: Is Overdue ──────────────────────────────────────────────────────
TaskSchema.virtual('isOverdue').get(function () {
  if (!this.deadline || this.status === 'Completed' || this.status === 'Cancelled') return false;
  return new Date() > new Date(this.deadline);
});

// ─── Virtual: Progress ────────────────────────────────────────────────────────
TaskSchema.virtual('subtaskProgress').get(function () {
  if (!this.subtasks || this.subtasks.length === 0) return null;
  const completed = this.subtasks.filter((s) => s.completed).length;
  return Math.round((completed / this.subtasks.length) * 100);
});

// ─── Pre-save: Set completedAt ────────────────────────────────────────────────
TaskSchema.pre('save', function (next) {
  if (this.isModified('status') && this.status === 'Completed' && !this.completedAt) {
    this.completedAt = new Date();
  }
  if (this.isModified('status') && this.status !== 'Completed') {
    this.completedAt = null;
  }
  next();
});

module.exports = mongoose.model('Task', TaskSchema);
