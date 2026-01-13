const express = require('express');
const router = express.Router();
const {
  getAllPurchases,
  getPurchase,
  createPurchase,
  updatePurchase,
  deletePurchase,
} = require('../controllers/purchaseController');
const authenticate = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');

// All routes require authentication
router.use(authenticate);

// GET routes - accessible by all authenticated users
router.get('/', getAllPurchases);
router.get('/:id', getPurchase);

// POST, PUT routes - require admin or manager role
router.post('/', authorize('admin', 'manager'), createPurchase);
router.put('/:id', authorize('admin', 'manager'), updatePurchase);

// DELETE - Admin only
router.delete('/:id', authorize('admin'), deletePurchase);

module.exports = router;
