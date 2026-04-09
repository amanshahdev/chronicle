/**
 * models/AIPlan.js - AI Plan Schema
 * 
 * WHAT: Stores AI-generated daily/weekly plans and productivity suggestions.
 * HOW:  Mongoose schema linked to User; stores structured plan items and raw AI response.
 * WHY:  Enables history tracking of AI plans and trend analysis over time.
 */

const mongoose = require('mongoose');

const PlanItemSchema = new mongoose.Schema({
  time: { type: String, required: true },        // e.g. "09:00"
  duration: { type: Number, required: true },    // minutes
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
  taskTitle: { type: String, required: true },
  category: { type: String, default: 'Other' },
  priority: { type: String, default: 'Medium' },
  type: {
    type: String,
    enum: ['task', 'break', 'focus', 'exercise', 'meal', 'review'],
    default: 'task',
  },
  completed: { type: Boolean, default: false },
  notes: { type: String, default: '' },
});

const AIPlanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    planType: {
      type: String,
      enum: ['daily', 'weekly'],
      required: true,
      default: 'daily',
    },
    planDate: {
      type: Date,
      required: true,
    },
    title: {
      type: String,
      default: 'AI Generated Plan',
    },
    summary: {
      type: String,
      default: '',
    },
    schedule: [PlanItemSchema],
    productivityTips: [{
      type: String,
    }],
    focusAreas: [{
      type: String,
    }],
    estimatedProductivityScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    tasksAnalyzed: {
      type: Number,
      default: 0,
    },
    rawAIResponse: {
      type: String,
      default: '',
    },
    model: {
      type: String,
      default: 'huggingface',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    feedback: {
      rating: { type: Number, min: 1, max: 5, default: null },
      comment: { type: String, default: '' },
    },
    completionRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
AIPlanSchema.index({ user: 1, planDate: -1 });
AIPlanSchema.index({ user: 1, planType: 1 });

// ─── Virtual: Items Completed Count ───────────────────────────────────────────
AIPlanSchema.virtual('completedItemsCount').get(function () {
  if (!this.schedule) return 0;
  return this.schedule.filter((item) => item.completed).length;
});

// ─── Pre-save: Recalculate Completion Rate ────────────────────────────────────
AIPlanSchema.pre('save', function (next) {
  if (this.schedule && this.schedule.length > 0) {
    const completed = this.schedule.filter((item) => item.completed).length;
    this.completionRate = Math.round((completed / this.schedule.length) * 100);
  }
  next();
});

module.exports = mongoose.model('AIPlan', AIPlanSchema);
