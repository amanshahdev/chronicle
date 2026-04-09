/**
 * routes/tasks.js - Task Routes
 * WHY: Organizes all task-related endpoints; all routes require JWT authentication.
 */

const express = require('express');
const router = express.Router();
const {
  getTasks,
  getTask,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
  bulkDeleteTasks,
  toggleSubtask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');

// All routes protected
router.use(protect);

router.route('/')
  .get(getTasks)
  .post(createTask);

router.delete('/bulk', bulkDeleteTasks);

router.route('/:id')
  .get(getTask)
  .put(updateTask)
  .delete(deleteTask);

router.patch('/:id/status', updateTaskStatus);
router.patch('/:id/subtask/:subtaskId', toggleSubtask);

module.exports = router;
