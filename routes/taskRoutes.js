const express = require('express');
const { body } = require('express-validator');
const {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getTaskStats,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// ─── All task routes are protected (require JWT) ──────────────────────────────
router.use(protect);

// ─── Validation Rules ─────────────────────────────────────────────────────────

const createTaskValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('Task title is required.')
    .isLength({ min: 3, max: 100 }).withMessage('Title must be between 3 and 100 characters.'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters.'),

  body('category')
    .optional()
    .isIn(['Personal', 'Work', 'Urgent']).withMessage('Category must be Personal, Work, or Urgent.'),

  body('status')
    .optional()
    .isIn(['Pending', 'Completed']).withMessage('Status must be Pending or Completed.'),

  body('dueDate')
    .optional()
    .isISO8601().withMessage('Due date must be a valid ISO 8601 date (e.g. 2024-12-31).'),
];

const updateTaskValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 }).withMessage('Title must be between 3 and 100 characters.'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters.'),

  body('category')
    .optional()
    .isIn(['Personal', 'Work', 'Urgent']).withMessage('Category must be Personal, Work, or Urgent.'),

  body('status')
    .optional()
    .isIn(['Pending', 'Completed']).withMessage('Status must be Pending or Completed.'),

  body('dueDate')
    .optional()
    .isISO8601().withMessage('Due date must be a valid ISO 8601 date.'),
];

// ─── Routes ───────────────────────────────────────────────────────────────────

// GET  /api/tasks/stats  → Task statistics (must be before /:id)
router.get('/stats', getTaskStats);

// GET  /api/tasks        → Get all tasks for logged-in user
// POST /api/tasks        → Create a new task
router.route('/')
  .get(getAllTasks)
  .post(createTaskValidation, createTask);

// GET    /api/tasks/:id  → Get single task
// PUT    /api/tasks/:id  → Update task
// DELETE /api/tasks/:id  → Delete task
router.route('/:id')
  .get(getTaskById)
  .put(updateTaskValidation, updateTask)
  .delete(deleteTask);

module.exports = router;
