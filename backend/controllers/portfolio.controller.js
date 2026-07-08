const Holding = require('../models/Portfolio');

// ─── GET /api/portfolio ───────────────────────────────────────────────────────
// Returns all holdings for the logged-in user
const getHoldings = async (req, res, next) => {
  try {
    const holdings = await Holding.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: holdings.length, data: holdings });
  } catch (error) {
    next(error);
  }
};

// ─── POST /api/portfolio ──────────────────────────────────────────────────────
// Add a new holding
const addHolding = async (req, res, next) => {
  try {
    const { coinId, coinName, symbol, quantity, buyPrice, buyDate, notes } = req.body;

    const holding = await Holding.create({
      userId: req.user._id,
      coinId,
      coinName,
      symbol,
      quantity,
      buyPrice,
      buyDate: buyDate || Date.now(),
      notes,
    });

    res.status(201).json({ success: true, data: holding });
  } catch (error) {
    next(error);
  }
};

// ─── PUT /api/portfolio/:id ───────────────────────────────────────────────────
// Update a holding (only owner can update)
const updateHolding = async (req, res, next) => {
  try {
    let holding = await Holding.findById(req.params.id);

    if (!holding) {
      return res.status(404).json({ success: false, message: 'Holding not found' });
    }

    // Make sure the holding belongs to the logged-in user
    if (holding.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { quantity, buyPrice, buyDate, notes } = req.body;

    holding = await Holding.findByIdAndUpdate(
      req.params.id,
      { quantity, buyPrice, buyDate, notes },
      { new: true, runValidators: true }
    );

    res.status(200).json({ success: true, data: holding });
  } catch (error) {
    next(error);
  }
};

// ─── DELETE /api/portfolio/:id ────────────────────────────────────────────────
// Delete a holding
const deleteHolding = async (req, res, next) => {
  try {
    const holding = await Holding.findById(req.params.id);

    if (!holding) {
      return res.status(404).json({ success: false, message: 'Holding not found' });
    }

    if (holding.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await holding.deleteOne();
    res.status(200).json({ success: true, message: 'Holding removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getHoldings, addHolding, updateHolding, deleteHolding };
