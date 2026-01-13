const express = require('express');
const router = express.Router();
const {
  getAllSales,
  getSale,
  createSale,
  updateSale,
  deleteSale,
} = require('../controllers/saleController');
const authenticate = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');

// All routes require authentication
router.use(authenticate);

// GET routes - accessible by all authenticated users
router.get('/', getAllSales);
router.get('/:id', getSale);

// POST route - all authenticated users can create sales
router.post('/', createSale);

// PUT route - require admin or manager role
router.put('/:id', authorize('admin', 'manager'), updateSale);

// DELETE - Admin only
router.delete('/:id', authorize('admin'), deleteSale);

module.exports = router;
