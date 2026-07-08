const express = require('express');
const { getTop20, getPricesForCoins, search, getHistory } = require('../controllers/market.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();
router.use(protect);

router.get('/top',     getTop20);
router.get('/prices',  getPricesForCoins);
router.get('/search',  search);
router.get('/history', getHistory);

module.exports = router;
