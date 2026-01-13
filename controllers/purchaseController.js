const Purchase = require('../models/Purchase');
const Product = require('../models/Product');
const Supplier = require('../models/Supplier');
const Finance = require('../models/Finance');

// @desc    Get all purchases
// @route   GET /api/purchases
// @access  Private
exports.getAllPurchases = async (req, res) => {
  try {
    const { product, supplier, purchasedBy, startDate, endDate } = req.query;
    const filter = {};

    if (product) filter.product = product;
    if (supplier) filter.supplier = supplier;
    if (purchasedBy) filter.purchasedBy = purchasedBy;

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const purchases = await Purchase.find(filter)
      .populate('product', 'name sku price')
      .populate('supplier', 'name email phone')
      .populate('purchasedBy', 'name email')
      .sort({ createdAt: -1 });

    // Calculate total cost
    const totalCost = purchases.reduce((sum, purchase) => sum + purchase.totalCost, 0);

    res.status(200).json({
      success: true,
      count: purchases.length,
      totalCost,
      data: { purchases },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch purchases',
      error: error.message,
    });
  }
};

// @desc    Get single purchase
// @route   GET /api/purchases/:id
// @access  Private
exports.getPurchase = async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id)
      .populate('product', 'name sku price stock')
      .populate('supplier', 'name email phone address')
      .populate('purchasedBy', 'name email role');

    if (!purchase) {
      return res.status(404).json({
        success: false,
        message: 'Purchase not found',
      });
    }

    res.status(200).json({
      success: true,
      data: { purchase },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch purchase',
      error: error.message,
    });
  }
};

// @desc    Create purchase (Auto-updates inventory and finance)
// @route   POST /api/purchases
// @access  Private (Admin, Manager)
exports.createPurchase = async (req, res) => {
  try {
    const {
      product,
      supplier,
      quantity,
      unitCost,
      purchaseDate,
      invoiceNumber,
      notes,
    } = req.body;

    // Validate product exists
    const productDoc = await Product.findById(product);
    if (!productDoc) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Validate supplier exists
    const supplierDoc = await Supplier.findById(supplier);
    if (!supplierDoc) {
      return res.status(404).json({
        success: false,
        message: 'Supplier not found',
      });
    }

    // Calculate total cost
    const cost = unitCost || productDoc.cost || 0;
    const totalCost = quantity * cost;

    // Create purchase
    const purchase = await Purchase.create({
      product,
      supplier,
      quantity,
      unitCost: cost,
      totalCost,
      purchasedBy: req.user.userId,
      purchaseDate: purchaseDate || Date.now(),
      invoiceNumber,
      notes,
    });

   
    productDoc.stock += quantity;
    
    if (unitCost) {
      productDoc.cost = unitCost;
    }
    await productDoc.save();

    
    await Finance.create({
      type: 'expense',
      amount: totalCost,
      description: `Purchase of ${quantity} x ${productDoc.name} from ${supplierDoc.name}`,
      category: 'Purchases',
      reference: purchase._id,
      referenceModel: 'Purchase',
      recordedBy: req.user.userId,
    });

    await purchase.populate('product', 'name sku price stock');
    await purchase.populate('supplier', 'name email phone');
    await purchase.populate('purchasedBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Purchase recorded successfully. Inventory updated.',
      data: { purchase },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create purchase',
      error: error.message,
    });
  }
};

// @desc    Update purchase
// @route   PUT /api/purchases/:id
// @access  Private (Admin, Manager)
exports.updatePurchase = async (req, res) => {
  try {
    const { quantity, unitCost, purchaseDate, invoiceNumber, notes } = req.body;

    const purchase = await Purchase.findById(req.params.id);
    if (!purchase) {
      return res.status(404).json({
        success: false,
        message: 'Purchase not found',
      });
    }

    // If quantity changed, adjust inventory
    if (quantity && quantity !== purchase.quantity) {
      const product = await Product.findById(purchase.product);
      const difference = quantity - purchase.quantity;

      product.stock += difference;
      await product.save();
    }

    const updateData = {};
    if (quantity) updateData.quantity = quantity;
    if (unitCost) updateData.unitCost = unitCost;
    if (purchaseDate) updateData.purchaseDate = purchaseDate;
    if (invoiceNumber !== undefined) updateData.invoiceNumber = invoiceNumber;
    if (notes !== undefined) updateData.notes = notes;

    const updatedPurchase = await Purchase.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate('product', 'name sku price')
      .populate('supplier', 'name email phone')
      .populate('purchasedBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Purchase updated successfully',
      data: { purchase: updatedPurchase },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update purchase',
      error: error.message,
    });
  }
};

// @desc    Delete purchase
// @route   DELETE /api/purchases/:id
// @access  Private (Admin only)
exports.deletePurchase = async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id);
    if (!purchase) {
      return res.status(404).json({
        success: false,
        message: 'Purchase not found',
      });
    }

    // Restore inventory (decrease stock)
    const product = await Product.findById(purchase.product);
    if (product) {
      product.stock -= purchase.quantity;
      if (product.stock < 0) product.stock = 0;
      await product.save();
    }

    // Delete related finance entry
    await Finance.deleteOne({
      reference: purchase._id,
      referenceModel: 'Purchase',
    });

    // Delete purchase
    await Purchase.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Purchase deleted and inventory adjusted',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete purchase',
      error: error.message,
    });
  }
};
