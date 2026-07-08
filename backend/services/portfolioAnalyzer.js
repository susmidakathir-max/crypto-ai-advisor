// Build enriched portfolio summary from raw holdings + CoinGecko data
const buildPortfolioSummary = (holdings, liveCoinsData) => {
  // Map coinId -> live data
  const priceMap = {};
  liveCoinsData.forEach(coin => { priceMap[coin.id] = coin; });

  let totalInvested = 0;
  let currentValue  = 0;

  const enriched = holdings.map(h => {
    const invested     = h.quantity * h.buyPrice;
    const live         = priceMap[h.coinId];
    const currentPrice = live?.current_price ?? h.buyPrice;
    const current      = h.quantity * currentPrice;
    const profit       = current - invested;
    const profitPct    = invested > 0 ? parseFloat(((profit / invested) * 100).toFixed(2)) : 0;
    const change24h    = live?.price_change_percentage_24h ?? 0;

    totalInvested += invested;
    currentValue  += current;

    return {
      coinId: h.coinId,
      coinName: h.coinName,
      symbol: h.symbol,
      quantity: h.quantity,
      buyPrice: h.buyPrice,
      currentPrice,
      totalInvested: invested,
      currentValue: current,
      profit,
      profitPct,
      change24h,
      allocationPct: 0, // filled in below
    };
  });

  // Fill allocation %
  enriched.forEach(h => {
    h.allocationPct = currentValue > 0
      ? parseFloat(((h.currentValue / currentValue) * 100).toFixed(2))
      : 0;
  });

  const totalProfit    = currentValue - totalInvested;
  const totalProfitPct = totalInvested > 0
    ? parseFloat(((totalProfit / totalInvested) * 100).toFixed(2))
    : 0;

  return { totalInvested, currentValue, totalProfit, totalProfitPct, holdings: enriched };
};

const getBestAndWorst = (enrichedHoldings) => {
  if (!enrichedHoldings.length) return { best: null, worst: null };
  const sorted = [...enrichedHoldings].sort((a, b) => b.profitPct - a.profitPct);
  return { best: sorted[0], worst: sorted[sorted.length - 1] };
};

const calculateRisk = (enrichedHoldings) => {
  if (!enrichedHoldings.length) return { level: 'Unknown', score: 0 };

  const maxAllocation = Math.max(...enrichedHoldings.map(h => h.allocationPct));

  let score = 5;
  if (maxAllocation > 70)      score = 9;
  else if (maxAllocation > 50) score = 7;
  else if (maxAllocation > 30) score = 5;
  else                          score = 3;

  if (enrichedHoldings.length <= 2) score = Math.min(score + 2, 10);
  if (enrichedHoldings.length >= 5) score = Math.max(score - 1, 1);

  let level = 'Low';
  if (score >= 8)      level = 'Very High';
  else if (score >= 6) level = 'High';
  else if (score >= 4) level = 'Medium';

  return { level, score };
};

module.exports = { buildPortfolioSummary, getBestAndWorst, calculateRisk };
