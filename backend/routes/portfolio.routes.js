const express = require('express');
const { body } = require('express-validator');
const {
  getHoldings,
  addHolding,
  updateHolding,
  deleteHolding,
} = require('../controllers/portfolio.controller');
const { protect } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');

const router = express.Router();

// All portfolio routes require authentication
router.use(protect);

// ─── Validation rules ─────────────────────────────────────────────────────────
const holdingRules = [
  body('coinId').trim().notEmpty().withMessage('Coin ID is required'),
  body('coinName').trim().notEmpty().withMessage('Coin name is required'),
  body('symbol').trim().notEmpty().withMessage('Symbol is required'),
  body('quantity')
    .notEmpty().withMessage('Quantity is required')
    .isFloat({ min: 0.000001 }).withMessage('Quantity must be a positive number'),
  body('buyPrice')
    .notEmpty().withMessage('Buy price is required')
    .isFloat({ min: 0 }).withMessage('Buy price must be a positive number'),
];

const updateRules = [
  body('quantity')
    .notEmpty().withMessage('Quantity is required')
    .isFloat({ min: 0.000001 }).withMessage('Quantity must be a positive number'),
  body('buyPrice')
    .notEmpty().withMessage('Buy price is required')
    .isFloat({ min: 0 }).withMessage('Buy price must be a positive number'),
];

// ─── Routes ───────────────────────────────────────────────────────────────────
router.get('/',     getHoldings);
router.post('/',    holdingRules,  validate, addHolding);
router.put('/:id',  updateRules,   validate, updateHolding);
router.delete('/:id', deleteHolding);

module.exports = router;
