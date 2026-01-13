const express = require('express');
const router = express.Router();
const {
  getAllSuppliers,
  getSupplier,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} = require('../controllers/supplierController');
const authenticate = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');

// All routes require authentication
router.use(authenticate);

// GET routes - accessible by all authenticated users
router.get('/', getAllSuppliers);
router.get('/:id', getSupplier);

// POST, PUT routes - require admin or manager role
router.post('/', authorize('admin', 'manager'), createSupplier);
router.put('/:id', authorize('admin', 'manager'), updateSupplier);

// DELETE - Admin only
router.delete('/:id', authorize('admin'), deleteSupplier);

module.exports = router;
