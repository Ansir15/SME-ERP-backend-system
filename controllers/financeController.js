const Finance = require('../models/Finance');

// @desc    Get all finance records
// @route   GET /api/finance
// @access  Private (Admin, Manager)
exports.getAllFinance = async (req, res) => {
  try {
    const { type, category, startDate, endDate } = req.query;
    const filter = {};

    if (type) filter.type = type;
    if (category) filter.category = category;

    if (startDate || endDate) {
      filter.transactionDate = {};
      if (startDate) filter.transactionDate.$gte = new Date(startDate);
      if (endDate) filter.transactionDate.$lte = new Date(endDate);
    }

    const finances = await Finance.find(filter)
      .populate('reference')
      .populate('recordedBy', 'name email')
      .sort({ transactionDate: -1 });

    // Calculate totals
    const totalRevenue = finances
      .filter((f) => f.type === 'revenue')
      .reduce((sum, f) => sum + f.amount, 0);

    const totalExpense = finances
      .filter((f) => f.type === 'expense')
      .reduce((sum, f) => sum + f.amount, 0);

    const profit = totalRevenue - totalExpense;

    res.status(200).json({
      success: true,
      count: finances.length,
      summary: {
        totalRevenue,
        totalExpense,
        profit,
      },
      data: { finances },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch finance records',
      error: error.message,
    });
  }
};

// @desc    Get single finance record
// @route   GET /api/finance/:id
// @access  Private (Admin, Manager)
exports.getFinance = async (req, res) => {
  try {
    const finance = await Finance.findById(req.params.id)
      .populate('reference')
      .populate('recordedBy', 'name email role');

    if (!finance) {
      return res.status(404).json({
        success: false,
        message: 'Finance record not found',
      });
    }

    res.status(200).json({
      success: true,
      data: { finance },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch finance record',
      error: error.message,
    });
  }
};

// @desc    Create finance entry (Manual)
// @route   POST /api/finance
// @access  Private (Admin only)
exports.createFinance = async (req, res) => {
  try {
    const { type, amount, description, category, transactionDate } = req.body;

    if (!type || !amount || !description) {
      return res.status(400).json({
        success: false,
        message: 'Type, amount, and description are required',
      });
    }

    const finance = await Finance.create({
      type,
      amount,
      description,
      category,
      transactionDate: transactionDate || Date.now(),
      recordedBy: req.user.userId,
    });

    await finance.populate('recordedBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Finance entry created successfully',
      data: { finance },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create finance entry',
      error: error.message,
    });
  }
};

// @desc    Update finance entry
// @route   PUT /api/finance/:id
// @access  Private (Admin only)
exports.updateFinance = async (req, res) => {
  try {
    const { type, amount, description, category, transactionDate } = req.body;

    // Prevent updating auto-generated entries
    const finance = await Finance.findById(req.params.id);
    if (finance.reference) {
      return res.status(400).json({
        success: false,
        message: 'Cannot update auto-generated finance entries from sales/purchases',
      });
    }

    const updateData = {};
    if (type) updateData.type = type;
    if (amount !== undefined) updateData.amount = amount;
    if (description) updateData.description = description;
    if (category) updateData.category = category;
    if (transactionDate) updateData.transactionDate = transactionDate;

    const updatedFinance = await Finance.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    ).populate('recordedBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Finance entry updated successfully',
      data: { finance: updatedFinance },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update finance entry',
      error: error.message,
    });
  }
};

// @desc    Delete finance entry
// @route   DELETE /api/finance/:id
// @access  Private (Admin only)
exports.deleteFinance = async (req, res) => {
  try {
    const finance = await Finance.findById(req.params.id);

    if (!finance) {
      return res.status(404).json({
        success: false,
        message: 'Finance record not found',
      });
    }

    // Prevent deleting auto-generated entries
    if (finance.reference) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete auto-generated finance entries from sales/purchases',
      });
    }

    await Finance.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Finance entry deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete finance entry',
      error: error.message,
    });
  }
};
