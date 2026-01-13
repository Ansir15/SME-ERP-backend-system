const express = require('express');
const router = express.Router();
const {
  getAllDepartments,
  getDepartment,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} = require('../controllers/departmentController');
const authenticate = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');

// All routes require authentication
router.use(authenticate);

// GET routes - accessible by all authenticated users
router.get('/', getAllDepartments);
router.get('/:id', getDepartment);

// POST, PUT routes - require admin or manager role
router.post('/', authorize('admin', 'manager'), createDepartment);
router.put('/:id', authorize('admin', 'manager'), updateDepartment);

// DELETE - Admin only
router.delete('/:id', authorize('admin'), deleteDepartment);

module.exports = router;
