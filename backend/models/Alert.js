const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    coinId:    { type: String, required: true, lowercase: true },
    coinName:  { type: String, required: true },
    symbol:    { type: String, required: true, uppercase: true },
    condition: { type: String, enum: ['below', 'above'], required: true },
    targetPrice: { type: Number, required: true, min: 0 },
    isActive:  { type: Boolean, default: true },
    triggered: { type: Boolean, default: false },
    triggeredAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Alert', alertSchema);
