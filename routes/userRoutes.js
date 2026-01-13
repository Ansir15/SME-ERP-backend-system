const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
} = require('../controllers/userController');
const authenticate = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');

// All routes require authentication
router.use(authenticate);

// GET routes - accessible by all authenticated users
router.get('/', authorize('admin', 'manager'), getAllUsers);
router.get('/:id', getUser);

// POST, PUT, DELETE routes - require admin or manager role
router.post('/', authorize('admin', 'manager'), createUser);
router.put('/:id', authorize('admin', 'manager'), updateUser);

// DELETE - Admin only
router.delete('/:id', authorize('admin'), deleteUser);

module.exports = router;
