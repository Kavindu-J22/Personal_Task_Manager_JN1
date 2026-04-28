const { validationResult } = require('express-validator');
const Task = require('../models/Task');

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const createTask = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }

  try {
    const { title, description, category, status, dueDate } = req.body;

    const task = await Task.create({
      title,
      description,
      category,
      status,
      dueDate: dueDate || null,
      user: req.user._id, // Comes from protect middleware
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully.',
      task,
    });
  } catch (error) {
    console.error('CreateTask Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating task.',
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all tasks for the logged-in user (with filtering & sorting)
// @route   GET /api/tasks
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const getAllTasks = async (req, res) => {
  try {
    const { status, category, sortBy, order } = req.query;

    // ─── Build query filter ────────────────────────────────────────────────
    const filter = { user: req.user._id };

    if (status && ['Pending', 'Completed'].includes(status)) {
      filter.status = status;
    }
    if (category && ['Personal', 'Work', 'Urgent'].includes(category)) {
      filter.category = category;
    }

    // ─── Build sort options ────────────────────────────────────────────────
    const sortField = sortBy || 'createdAt';
    const sortOrder = order === 'asc' ? 1 : -1;
    const sortOptions = { [sortField]: sortOrder };

    const tasks = await Task.find(filter).sort(sortOptions);

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    console.error('GetAllTasks Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching tasks.',
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get a single task by ID
// @route   GET /api/tasks/:id
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    // ─── Ensure task belongs to the logged-in user ─────────────────────────
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not own this task.',
      });
    }

    res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    console.error('GetTaskById Error:', error);

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID format.',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error fetching task.',
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Update a task by ID
// @route   PUT /api/tasks/:id
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const updateTask = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }

  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    // ─── Ensure task belongs to the logged-in user ─────────────────────────
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not own this task.',
      });
    }

    // ─── Only update allowed fields ────────────────────────────────────────
    const allowedUpdates = ['title', 'description', 'category', 'status', 'dueDate'];
    const updates = {};
    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    task = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Task updated successfully.',
      task,
    });
  } catch (error) {
    console.error('UpdateTask Error:', error);

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID format.',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error updating task.',
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Delete a task by ID
// @route   DELETE /api/tasks/:id
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    // ─── Ensure task belongs to the logged-in user ─────────────────────────
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not own this task.',
      });
    }

    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully.',
      deletedTaskId: req.params.id,
    });
  } catch (error) {
    console.error('DeleteTask Error:', error);

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID format.',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error deleting task.',
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get task statistics for the logged-in user
// @route   GET /api/tasks/stats
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const getTaskStats = async (req, res) => {
  try {
    const stats = await Task.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] } },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
          personal: { $sum: { $cond: [{ $eq: ['$category', 'Personal'] }, 1, 0] } },
          work: { $sum: { $cond: [{ $eq: ['$category', 'Work'] }, 1, 0] } },
          urgent: { $sum: { $cond: [{ $eq: ['$category', 'Urgent'] }, 1, 0] } },
        },
      },
    ]);

    const result = stats[0] || {
      total: 0,
      pending: 0,
      completed: 0,
      personal: 0,
      work: 0,
      urgent: 0,
    };

    res.status(200).json({
      success: true,
      stats: {
        total: result.total,
        byStatus: { pending: result.pending, completed: result.completed },
        byCategory: {
          personal: result.personal,
          work: result.work,
          urgent: result.urgent,
        },
      },
    });
  } catch (error) {
    console.error('GetTaskStats Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching task statistics.',
    });
  }
};

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getTaskStats,
};
