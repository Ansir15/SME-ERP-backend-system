const express = require('express');
const router = express.Router();
const {
  getAllProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const authenticate = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');

// All routes require authentication
router.use(authenticate);

// GET routes - accessible by all authenticated users
router.get('/', getAllProducts);
router.get('/:id', getProduct);

// POST, PUT routes - require admin or manager role
router.post('/', authorize('admin', 'manager'), createProduct);
router.put('/:id', authorize('admin', 'manager'), updateProduct);

// DELETE - Admin only
router.delete('/:id', authorize('admin'), deleteProduct);

module.exports = router;
