const { getLivePrices, getTopCoins, searchCoins, getHistoricalData } = require('../services/coinGecko');

const getTop20 = async (req, res, next) => {
  try {
    const data = await getTopCoins('usd', 20);
    res.json({ success: true, data });
  } catch (e) { next(e); }
};

const getPricesForCoins = async (req, res, next) => {
  try {
    const { ids } = req.query;
    if (!ids) return res.status(400).json({ success: false, message: 'ids param required' });
    const data = await getLivePrices(ids.split(',').map(s => s.trim()).filter(Boolean));
    res.json({ success: true, data });
  } catch (e) { next(e); }
};

const search = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ success: false, message: 'q param required' });
    res.json({ success: true, data: await searchCoins(q) });
  } catch (e) { next(e); }
};

// GET /api/market/history?ids=bitcoin,ethereum&days=30
const getHistory = async (req, res, next) => {
  try {
    const { ids, days = 30 } = req.query;
    if (!ids) return res.status(400).json({ success: false, message: 'ids param required' });
    const coinIds = ids.split(',').map(s => s.trim()).filter(Boolean);
    const results = await Promise.all(
      coinIds.map(async (id) => {
        const data = await getHistoricalData(id, Number(days));
        return { coinId: id, prices: data.prices }; // [[timestamp, price], ...]
      })
    );
    res.json({ success: true, data: results });
  } catch (e) { next(e); }
};

module.exports = { getTop20, getPricesForCoins, search, getHistory };
