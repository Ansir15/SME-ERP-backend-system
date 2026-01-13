const express = require('express');
const router = express.Router();
const {
  getAllFinance,
  getFinance,
  createFinance,
  updateFinance,
  deleteFinance,
} = require('../controllers/financeController');
const authenticate = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');

// All routes require authentication
router.use(authenticate);

// GET routes - require admin or manager role
router.get('/', authorize('admin', 'manager'), getAllFinance);
router.get('/:id', authorize('admin', 'manager'), getFinance);

// POST, PUT, DELETE routes - Admin only
router.post('/', authorize('admin'), createFinance);
router.put('/:id', authorize('admin'), updateFinance);
router.delete('/:id', authorize('admin'), deleteFinance);

module.exports = router;
