const mongoose = require('mongoose');

const financeSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['revenue', 'expense'],
      required: [true, 'Finance type is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    category: {
      type: String,
      trim: true,
    },
    reference: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'referenceModel',
    },
    referenceModel: {
      type: String,
      enum: ['Sale', 'Purchase'],
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    transactionDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

financeSchema.index({ type: 1 });
financeSchema.index({ transactionDate: -1 });
financeSchema.index({ recordedBy: 1 });

module.exports = mongoose.model('Finance', financeSchema);
