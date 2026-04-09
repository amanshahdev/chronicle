/**
 * controllers/taskController.js - Task CRUD Controller
 * 
 * WHAT: Full CRUD operations for tasks plus bulk operations.
 * HOW:  Mongoose queries filtered by req.user.id; pagination and sorting supported.
 * WHY:  Keeps all task logic in one place; uses asyncHandler to avoid repetitive try/catch.
 */

const Task = require('../models/Task');
const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorHandler');

// ─── GET /api/tasks ─────────────────────────────────────────────────────────
exports.getTasks = asyncHandler(async (req, res) => {
  const {
    status,
    category,
    priority,
    search,
    sortBy = 'createdAt',
    order = 'desc',
    page = 1,
    limit = 50,
    startDate,
    endDate,
  } = req.query;

  const query = { user: req.user.id };

  if (status && status !== 'All') query.status = status;
  if (category && category !== 'All') query.category = category;
  if (priority && priority !== 'All') query.priority = priority;
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } },
    ];
  }
  if (startDate || endDate) {
    query.deadline = {};
    if (startDate) query.deadline.$gte = new Date(startDate);
    if (endDate) query.deadline.$lte = new Date(endDate);
  }

  const sortOrder = order === 'desc' ? -1 : 1;
  const validSortFields = ['createdAt', 'deadline', 'priority', 'title', 'status', 'updatedAt'];
  const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const totalCount = await Task.countDocuments(query);

  const tasks = await Task.find(query)
    .sort({ [sortField]: sortOrder })
    .skip(skip)
    .limit(parseInt(limit))
    .lean({ virtuals: true });

  res.status(200).json({
    success: true,
    count: tasks.length,
    total: totalCount,
    page: parseInt(page),
    totalPages: Math.ceil(totalCount / parseInt(limit)),
    tasks,
  });
});

// ─── GET /api/tasks/:id ──────────────────────────────────────────────────────
exports.getTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user.id }).lean({ virtuals: true });

  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found.' });
  }

  res.status(200).json({ success: true, task });
});

// ─── POST /api/tasks ─────────────────────────────────────────────────────────
exports.createTask = asyncHandler(async (req, res) => {
  const {
    title, description, category, priority, status,
    deadline, estimatedTime, subtasks, tags, scheduledDate,
    isRecurring, recurringPattern, notes,
  } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ success: false, message: 'Task title is required.' });
  }

  const task = await Task.create({
    user: req.user.id,
    title: title.trim(),
    description: description?.trim() || '',
    category: category || 'Personal',
    priority: priority || 'Medium',
    status: status || 'Todo',
    deadline: deadline ? new Date(deadline) : null,
    estimatedTime: estimatedTime || 30,
    subtasks: subtasks || [],
    tags: tags || [],
    scheduledDate: scheduledDate ? new Date(scheduledDate) : null,
    isRecurring: isRecurring || false,
    recurringPattern: recurringPattern || null,
    notes: notes?.trim() || '',
  });

  // Return with virtuals
  const populated = await Task.findById(task._id).lean({ virtuals: true });

  res.status(201).json({
    success: true,
    message: 'Task created successfully.',
    task: populated,
  });
});

// ─── PUT /api/tasks/:id ──────────────────────────────────────────────────────
exports.updateTask = asyncHandler(async (req, res) => {
  let task = await Task.findOne({ _id: req.params.id, user: req.user.id });

  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found.' });
  }

  const allowedFields = [
    'title', 'description', 'category', 'priority', 'status',
    'deadline', 'estimatedTime', 'actualTime', 'subtasks', 'tags',
    'scheduledDate', 'isRecurring', 'recurringPattern', 'notes',
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      task[field] = req.body[field];
    }
  });

  // Handle deadline conversion
  if (req.body.deadline !== undefined) {
    task.deadline = req.body.deadline ? new Date(req.body.deadline) : null;
  }

  await task.save();

  // Update user productivity score if task completed
  if (req.body.status === 'Completed') {
    await updateProductivityScore(req.user.id);
  }

  const updated = await Task.findById(task._id).lean({ virtuals: true });

  res.status(200).json({
    success: true,
    message: 'Task updated successfully.',
    task: updated,
  });
});

// ─── PATCH /api/tasks/:id/status ─────────────────────────────────────────────
exports.updateTaskStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ success: false, message: 'Status is required.' });
  }

  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { status, ...(status === 'Completed' ? { completedAt: new Date() } : { completedAt: null }) },
    { new: true, runValidators: true }
  ).lean({ virtuals: true });

  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found.' });
  }

  if (status === 'Completed') {
    await updateProductivityScore(req.user.id);
  }

  res.status(200).json({ success: true, message: 'Task status updated.', task });
});

// ─── DELETE /api/tasks/:id ───────────────────────────────────────────────────
exports.deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });

  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found.' });
  }

  res.status(200).json({ success: true, message: 'Task deleted successfully.' });
});

// ─── DELETE /api/tasks/bulk ───────────────────────────────────────────────────
exports.bulkDeleteTasks = asyncHandler(async (req, res) => {
  const { taskIds } = req.body;

  if (!taskIds || !Array.isArray(taskIds) || taskIds.length === 0) {
    return res.status(400).json({ success: false, message: 'Please provide task IDs.' });
  }

  const result = await Task.deleteMany({ _id: { $in: taskIds }, user: req.user.id });

  res.status(200).json({
    success: true,
    message: `${result.deletedCount} task(s) deleted.`,
    deletedCount: result.deletedCount,
  });
});

// ─── PATCH /api/tasks/:id/subtask/:subtaskId ──────────────────────────────────
exports.toggleSubtask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user.id });

  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found.' });
  }

  const subtask = task.subtasks.id(req.params.subtaskId);
  if (!subtask) {
    return res.status(404).json({ success: false, message: 'Subtask not found.' });
  }

  subtask.completed = !subtask.completed;
  subtask.completedAt = subtask.completed ? new Date() : null;

  await task.save();

  res.status(200).json({ success: true, message: 'Subtask updated.', task });
});

// ─── Helper: Update productivity score ────────────────────────────────────────
const updateProductivityScore = async (userId) => {
  try {
    const now = new Date();
    const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);

    const [total, completed] = await Promise.all([
      Task.countDocuments({ user: userId, createdAt: { $gte: weekAgo } }),
      Task.countDocuments({ user: userId, status: 'Completed', completedAt: { $gte: weekAgo } }),
    ]);

    const score = total > 0 ? Math.round((completed / total) * 100) : 0;

    await User.findByIdAndUpdate(userId, { productivityScore: score });
  } catch (err) {
    console.error('Error updating productivity score:', err);
  }
};
