const Sale = require('../models/Sale');
const Product = require('../models/Product');
const Finance = require('../models/Finance');

// @desc    Get all sales
// @route   GET /api/sales
// @access  Private
exports.getAllSales = async (req, res) => {
  try {
    const { product, soldBy, startDate, endDate } = req.query;
    const filter = {};

    if (product) filter.product = product;
    if (soldBy) filter.soldBy = soldBy;

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const sales = await Sale.find(filter)
      .populate('product', 'name sku price')
      .populate('soldBy', 'name email')
      .sort({ createdAt: -1 });

    // Calculate total revenue
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.totalAmount, 0);

    res.status(200).json({
      success: true,
      count: sales.length,
      totalRevenue,
      data: { sales },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sales',
      error: error.message,
    });
  }
};

// @desc    Get single sale
// @route   GET /api/sales/:id
// @access  Private
exports.getSale = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id)
      .populate('product', 'name sku price stock')
      .populate('soldBy', 'name email role');

    if (!sale) {
      return res.status(404).json({
        success: false,
        message: 'Sale not found',
      });
    }

    res.status(200).json({
      success: true,
      data: { sale },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sale',
      error: error.message,
    });
  }
};

// @desc    Create sale (Auto-updates inventory and finance)
// @route   POST /api/sales
// @access  Private
exports.createSale = async (req, res) => {
  try {
    const { product, quantity, unitPrice, customerName, customerEmail, notes } = req.body;

    // Validate product exists
    const productDoc = await Product.findById(product);
    if (!productDoc) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Check stock availability
    if (productDoc.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available: ${productDoc.stock}, Requested: ${quantity}`,
      });
    }

    // Calculate total amount
    const price = unitPrice || productDoc.price;
    const totalAmount = quantity * price;

    // Create sale
    const sale = await Sale.create({
      product,
      quantity,
      unitPrice: price,
      totalAmount,
      soldBy: req.user.userId,
      customerName,
      customerEmail,
      notes,
    });

    // Auto-update inventory: Decrease stock
    productDoc.stock -= quantity;
    await productDoc.save();

    // Auto-create finance entry (Revenue)
    await Finance.create({
      type: 'revenue',
      amount: totalAmount,
      description: `Sale of ${quantity} x ${productDoc.name}`,
      category: 'Sales',
      reference: sale._id,
      referenceModel: 'Sale',
      recordedBy: req.user.userId,
    });

    await sale.populate('product', 'name sku price');
    await sale.populate('soldBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Sale recorded successfully. Inventory updated.',
      data: { sale },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create sale',
      error: error.message,
    });
  }
};

// @desc    Update sale
// @route   PUT /api/sales/:id
// @access  Private (Admin, Manager)
exports.updateSale = async (req, res) => {
  try {
    const { quantity, unitPrice, customerName, customerEmail, notes } = req.body;

    const sale = await Sale.findById(req.params.id);
    if (!sale) {
      return res.status(404).json({
        success: false,
        message: 'Sale not found',
      });
    }

    // If quantity changed, adjust inventory
    if (quantity && quantity !== sale.quantity) {
      const product = await Product.findById(sale.product);
      const difference = quantity - sale.quantity;

      if (product.stock < difference) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient stock to update sale',
        });
      }

      product.stock -= difference;
      await product.save();
    }

    const updateData = {};
    if (quantity) updateData.quantity = quantity;
    if (unitPrice) updateData.unitPrice = unitPrice;
    if (customerName !== undefined) updateData.customerName = customerName;
    if (customerEmail !== undefined) updateData.customerEmail = customerEmail;
    if (notes !== undefined) updateData.notes = notes;

    const updatedSale = await Sale.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate('product', 'name sku price')
      .populate('soldBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Sale updated successfully',
      data: { sale: updatedSale },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update sale',
      error: error.message,
    });
  }
};

// @desc    Delete sale
// @route   DELETE /api/sales/:id
// @access  Private (Admin only)
exports.deleteSale = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) {
      return res.status(404).json({
        success: false,
        message: 'Sale not found',
      });
    }

    // Restore inventory
    const product = await Product.findById(sale.product);
    if (product) {
      product.stock += sale.quantity;
      await product.save();
    }

    // Delete related finance entry
    await Finance.deleteOne({
      reference: sale._id,
      referenceModel: 'Sale',
    });

    // Delete sale
    await Sale.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Sale deleted and inventory restored',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete sale',
      error: error.message,
    });
  }
};
