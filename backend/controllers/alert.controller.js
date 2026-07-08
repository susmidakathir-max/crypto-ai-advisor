const Alert = require('../models/Alert');

// GET /api/alerts
const getAlerts = async (req, res, next) => {
  try {
    const alerts = await Alert.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: alerts });
  } catch (e) { next(e); }
};

// POST /api/alerts
const createAlert = async (req, res, next) => {
  try {
    const { coinId, coinName, symbol, condition, targetPrice } = req.body;
    const alert = await Alert.create({ userId: req.user._id, coinId, coinName, symbol, condition, targetPrice });
    res.status(201).json({ success: true, data: alert });
  } catch (e) { next(e); }
};

// DELETE /api/alerts/:id
const deleteAlert = async (req, res, next) => {
  try {
    const alert = await Alert.findById(req.params.id);
    if (!alert) return res.status(404).json({ success: false, message: 'Alert not found' });
    if (alert.userId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorized' });
    await alert.deleteOne();
    res.json({ success: true, message: 'Alert deleted' });
  } catch (e) { next(e); }
};

// PUT /api/alerts/:id/toggle
const toggleAlert = async (req, res, next) => {
  try {
    const alert = await Alert.findById(req.params.id);
    if (!alert) return res.status(404).json({ success: false, message: 'Alert not found' });
    if (alert.userId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorized' });
    alert.isActive   = !alert.isActive;
    alert.triggered  = false;
    await alert.save();
    res.json({ success: true, data: alert });
  } catch (e) { next(e); }
};

// POST /api/alerts/check  — called by frontend polling
const checkAlerts = async (req, res, next) => {
  try {
    const { prices } = req.body; // { bitcoin: 60000, ethereum: 2500, ... }
    const alerts = await Alert.find({ userId: req.user._id, isActive: true, triggered: false });
    const fired = [];
    for (const alert of alerts) {
      const current = prices[alert.coinId];
      if (current == null) continue;
      const hit =
        (alert.condition === 'below' && current <= alert.targetPrice) ||
        (alert.condition === 'above' && current >= alert.targetPrice);
      if (hit) {
        alert.triggered   = true;
        alert.triggeredAt = new Date();
        await alert.save();
        fired.push({ ...alert.toObject(), currentPrice: current });
      }
    }
    res.json({ success: true, fired });
  } catch (e) { next(e); }
};

module.exports = { getAlerts, createAlert, deleteAlert, toggleAlert, checkAlerts };
