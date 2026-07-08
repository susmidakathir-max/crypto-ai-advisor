const Holding    = require('../models/Portfolio');
const { getLivePrices, getTopCoins } = require('../services/coinGecko');
const { buildPortfolioSummary, getBestAndWorst, calculateRisk } = require('../services/portfolioAnalyzer');
const { analyzePortfolio, generateMarketSignals } = require('../services/aiAdvisor');

const delay = (ms) => new Promise(r => setTimeout(r, ms));

const analyze = async (req, res, next) => {
  try {
    // 1. Get holdings
    const holdings = await Holding.find({ userId: req.user._id });
    if (!holdings.length) {
      return res.status(400).json({ success: false, message: 'Add some holdings to your portfolio first.' });
    }

    // 2. Fetch live prices for portfolio coins
    const coinIds = [...new Set(holdings.map(h => h.coinId))];
    let liveData = [];
    try {
      liveData = await getLivePrices(coinIds);
    } catch (err) {
      if (err.response?.status === 429) {
        return res.status(429).json({
          success: false,
          message: 'CoinGecko rate limit hit. Please wait 60 seconds and try again.',
        });
      }
      throw err;
    }

    // 3. Build portfolio analytics
    const summary         = buildPortfolioSummary(holdings, liveData);
    const { best, worst } = getBestAndWorst(summary.holdings);
    const risk            = calculateRisk(summary.holdings);

    // 4. Get AI advice
    const ai = await analyzePortfolio({ ...summary, risk });

    // 5. Fetch top 20 for market signals — with delay, non-fatal if it fails
    await delay(600);
    let marketSignals = [];
    try {
      const topCoins  = await getTopCoins('usd', 20);
      marketSignals   = generateMarketSignals(topCoins);
    } catch (err) {
      // Rate limited on top coins — still return portfolio analysis
      console.warn('Top coins fetch failed:', err.message);
    }

    res.status(200).json({
      success: true,
      data: {
        summary: { ...summary, risk, best, worst },
        ai,
        marketSignals,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { analyze };
