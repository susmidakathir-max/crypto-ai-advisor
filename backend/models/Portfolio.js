const mongoose = require('mongoose');

const holdingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    coinId: {
      type: String, // CoinGecko ID, e.g. "bitcoin", "ethereum"
      required: [true, 'Coin ID is required'],
      lowercase: true,
      trim: true,
    },
    coinName: {
      type: String, // Human-readable name, e.g. "Bitcoin"
      required: [true, 'Coin name is required'],
      trim: true,
    },
    symbol: {
      type: String, // e.g. "BTC"
      required: [true, 'Symbol is required'],
      uppercase: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0, 'Quantity must be positive'],
    },
    buyPrice: {
      type: Number, // price in USD at time of purchase
      required: [true, 'Buy price is required'],
      min: [0, 'Buy price must be positive'],
    },
    buyDate: {
      type: Date,
      required: [true, 'Buy date is required'],
      default: Date.now,
    },
    notes: {
      type: String,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

// ─── Virtual: total invested ──────────────────────────────────────────────────
holdingSchema.virtual('totalInvested').get(function () {
  return this.quantity * this.buyPrice;
});

module.exports = mongoose.model('Holding', holdingSchema);
