const express = require('express');
const { body } = require('express-validator');
const { getAlerts, createAlert, deleteAlert, toggleAlert, checkAlerts } = require('../controllers/alert.controller');
const { protect } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');

const router = express.Router();
router.use(protect);

const rules = [
  body('coinId').trim().notEmpty().withMessage('Coin ID required'),
  body('coinName').trim().notEmpty().withMessage('Coin name required'),
  body('symbol').trim().notEmpty().withMessage('Symbol required'),
  body('condition').isIn(['below', 'above']).withMessage('Condition must be below or above'),
  body('targetPrice').isFloat({ min: 0 }).withMessage('Target price must be positive'),
];

router.get('/',           getAlerts);
router.post('/',          rules, validate, createAlert);
router.delete('/:id',     deleteAlert);
router.put('/:id/toggle', toggleAlert);
router.post('/check',     checkAlerts);

module.exports = router;
