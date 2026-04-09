/**
 * controllers/analyticsController.js - Analytics & Reporting Controller
 * 
 * WHAT: Aggregates task data into meaningful metrics for charts and KPI cards.
 * HOW:  MongoDB aggregation pipelines grouped by date, category, priority, and status.
 * WHY:  Provides all data the frontend charts need in a single efficient query.
 */

const Task = require('../models/Task');
const AIPlan = require('../models/AIPlan');
const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorHandler');

// ─── GET /api/analytics/overview ──────────────────────────────────────────────
exports.getOverview = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);

  const [
    totalTasks,
    completedTasks,
    pendingTasks,
    inProgressTasks,
    cancelledTasks,
    overdueCount,
    todayCompleted,
    weekCompleted,
    monthCompleted,
    urgentTasks,
    totalPlans,
    user,
  ] = await Promise.all([
    Task.countDocuments({ user: userId }),
    Task.countDocuments({ user: userId, status: 'Completed' }),
    Task.countDocuments({ user: userId, status: 'Todo' }),
    Task.countDocuments({ user: userId, status: 'In Progress' }),
    Task.countDocuments({ user: userId, status: 'Cancelled' }),
    Task.countDocuments({
      user: userId,
      status: { $in: ['Todo', 'In Progress'] },
      deadline: { $lt: now },
    }),
    Task.countDocuments({ user: userId, status: 'Completed', completedAt: { $gte: startOfDay } }),
    Task.countDocuments({ user: userId, status: 'Completed', completedAt: { $gte: weekAgo } }),
    Task.countDocuments({ user: userId, status: 'Completed', completedAt: { $gte: monthAgo } }),
    Task.countDocuments({ user: userId, status: { $ne: 'Completed' }, priority: 'Urgent' }),
    AIPlan.countDocuments({ user: userId }),
    User.findById(userId).select('productivityScore streak'),
  ]);

  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  res.status(200).json({
    success: true,
    data: {
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      cancelledTasks,
      overdueCount,
      urgentTasks,
      completionRate,
      todayCompleted,
      weekCompleted,
      monthCompleted,
      totalPlans,
      productivityScore: user?.productivityScore || 0,
      streak: user?.streak || { current: 0, longest: 0 },
    },
  });
});

// ─── GET /api/analytics/trends ────────────────────────────────────────────────
exports.getTrends = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { days = 30 } = req.query;
  const daysNum = Math.min(parseInt(days), 90);
  const startDate = new Date(Date.now() - daysNum * 24 * 60 * 60 * 1000);

  // Daily task completion trend
  const completionTrend = await Task.aggregate([
    {
      $match: {
        user: require('mongoose').Types.ObjectId.createFromHexString(userId.toString()),
        completedAt: { $gte: startDate },
        status: 'Completed',
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$completedAt' },
          month: { $month: '$completedAt' },
          day: { $dayOfMonth: '$completedAt' },
        },
        count: { $sum: 1 },
        date: { $first: '$completedAt' },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
  ]);

  // Tasks created per day
  const creationTrend = await Task.aggregate([
    {
      $match: {
        user: require('mongoose').Types.ObjectId.createFromHexString(userId.toString()),
        createdAt: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' },
        },
        count: { $sum: 1 },
        date: { $first: '$createdAt' },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
  ]);

  // Fill in missing days with 0
  const dateMap = {};
  for (let i = 0; i < daysNum; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    const key = d.toISOString().split('T')[0];
    dateMap[key] = { date: key, completed: 0, created: 0 };
  }

  completionTrend.forEach(item => {
    const key = `${item._id.year}-${String(item._id.month).padStart(2, '0')}-${String(item._id.day).padStart(2, '0')}`;
    if (dateMap[key]) dateMap[key].completed = item.count;
  });

  creationTrend.forEach(item => {
    const key = `${item._id.year}-${String(item._id.month).padStart(2, '0')}-${String(item._id.day).padStart(2, '0')}`;
    if (dateMap[key]) dateMap[key].created = item.count;
  });

  const trendData = Object.values(dateMap).map(d => ({
    date: d.date,
    label: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    completed: d.completed,
    created: d.created,
  }));

  res.status(200).json({ success: true, data: trendData });
});

// ─── GET /api/analytics/by-category ──────────────────────────────────────────
exports.getByCategory = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const categoryStats = await Task.aggregate([
    {
      $match: {
        user: require('mongoose').Types.ObjectId.createFromHexString(userId.toString()),
      },
    },
    {
      $group: {
        _id: '$category',
        total: { $sum: 1 },
        completed: {
          $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
        },
        pending: {
          $sum: { $cond: [{ $eq: ['$status', 'Todo'] }, 1, 0] },
        },
        inProgress: {
          $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] },
        },
      },
    },
    { $sort: { total: -1 } },
  ]);

  const colorMap = {
    Work: '#6366f1',
    Study: '#8b5cf6',
    Personal: '#10b981',
    Health: '#f43f5e',
    Finance: '#f59e0b',
    Other: '#64748b',
  };

  const data = categoryStats.map(stat => ({
    category: stat._id,
    total: stat.total,
    completed: stat.completed,
    pending: stat.pending,
    inProgress: stat.inProgress,
    completionRate: stat.total > 0 ? Math.round((stat.completed / stat.total) * 100) : 0,
    color: colorMap[stat._id] || '#64748b',
  }));

  res.status(200).json({ success: true, data });
});

// ─── GET /api/analytics/by-priority ──────────────────────────────────────────
exports.getByPriority = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const priorityStats = await Task.aggregate([
    {
      $match: {
        user: require('mongoose').Types.ObjectId.createFromHexString(userId.toString()),
      },
    },
    {
      $group: {
        _id: '$priority',
        total: { $sum: 1 },
        completed: {
          $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
        },
      },
    },
    { $sort: { total: -1 } },
  ]);

  const colorMap = {
    Urgent: '#f43f5e',
    High: '#f97316',
    Medium: '#f59e0b',
    Low: '#10b981',
  };

  const data = priorityStats.map(stat => ({
    priority: stat._id,
    total: stat.total,
    completed: stat.completed,
    completionRate: stat.total > 0 ? Math.round((stat.completed / stat.total) * 100) : 0,
    color: colorMap[stat._id] || '#64748b',
  }));

  res.status(200).json({ success: true, data });
});

// ─── GET /api/analytics/productivity-history ──────────────────────────────────
exports.getProductivityHistory = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  // Weekly productivity scores for last 8 weeks
  const eightWeeksAgo = new Date(Date.now() - 56 * 24 * 60 * 60 * 1000);

  const weeklyData = await Task.aggregate([
    {
      $match: {
        user: require('mongoose').Types.ObjectId.createFromHexString(userId.toString()),
        createdAt: { $gte: eightWeeksAgo },
      },
    },
    {
      $group: {
        _id: { $week: '$createdAt' },
        total: { $sum: 1 },
        completed: {
          $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
        },
        weekStart: { $min: '$createdAt' },
      },
    },
    { $sort: { '_id': 1 } },
  ]);

  const data = weeklyData.map(week => ({
    week: new Date(week.weekStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    score: week.total > 0 ? Math.round((week.completed / week.total) * 100) : 0,
    total: week.total,
    completed: week.completed,
  }));

  res.status(200).json({ success: true, data });
});

// ─── GET /api/analytics/calendar ─────────────────────────────────────────────
exports.getCalendarData = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { year, month } = req.query;

  const now = new Date();
  const targetYear = parseInt(year) || now.getFullYear();
  const targetMonth = parseInt(month) !== undefined ? parseInt(month) : now.getMonth();

  const startDate = new Date(targetYear, targetMonth, 1);
  const endDate = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59);

  const tasks = await Task.find({
    user: userId,
    $or: [
      { deadline: { $gte: startDate, $lte: endDate } },
      { scheduledDate: { $gte: startDate, $lte: endDate } },
    ],
  }).lean({ virtuals: true });

  // Group tasks by date
  const tasksByDate = {};
  tasks.forEach(task => {
    const dateKey = task.deadline
      ? new Date(task.deadline).toISOString().split('T')[0]
      : new Date(task.scheduledDate).toISOString().split('T')[0];

    if (!tasksByDate[dateKey]) tasksByDate[dateKey] = [];
    tasksByDate[dateKey].push(task);
  });

  res.status(200).json({ success: true, data: tasksByDate });
});
