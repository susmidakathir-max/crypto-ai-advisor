/**
 * aiAdvisor.js — AI Portfolio Analyzer
 * Uses Anthropic Claude if ANTHROPIC_API_KEY is set,
 * otherwise falls back to smart rule-based analysis.
 */

// ─── Rule-based signal engine ─────────────────────────────────────────────────
const getSignal = (c24, c7) => {
  if (c24 < -8 && c7 < -15) return { signal: 'STRONG BUY',  colour: 'green',  reason: 'Heavy dip — potential recovery opportunity' };
  if (c24 < -4 && c7 < -8)  return { signal: 'BUY',         colour: 'green',  reason: 'Short-term pullback on a downtrend' };
  if (c24 > 10 && c7 > 20)  return { signal: 'OVERBOUGHT',  colour: 'red',    reason: 'Rapid rise — high risk of correction' };
  if (c24 > 5  && c7 > 10)  return { signal: 'CAUTION',     colour: 'yellow', reason: 'Strong momentum but may be overextended' };
  if (c24 >= -2 && c24 <= 2) return { signal: 'HOLD',       colour: 'blue',   reason: 'Price is stable — no urgent action needed' };
  if (c24 > 2  && c7 > 0)   return { signal: 'BULLISH',     colour: 'green',  reason: 'Positive momentum — consider holding or adding' };
  return { signal: 'NEUTRAL', colour: 'slate', reason: 'Mixed signals — monitor closely' };
};

const generateMarketSignals = (topCoins) =>
  topCoins.map(coin => ({
    coinId:    coin.id,
    coinName:  coin.name,
    symbol:    coin.symbol?.toUpperCase(),
    image:     coin.image,
    price:     coin.current_price,
    change24h: coin.price_change_percentage_24h ?? 0,
    change7d:  coin.price_change_percentage_7d_in_currency ?? 0,
    marketCap: coin.market_cap,
    ...getSignal(coin.price_change_percentage_24h ?? 0, coin.price_change_percentage_7d_in_currency ?? 0),
  }));

// ─── Rule-based portfolio advice (fallback) ───────────────────────────────────
const ruleBasedAdvice = (summary) => {
  const maxAlloc   = Math.max(...summary.holdings.map(h => h.allocationPct));
  const heavyCoin  = summary.holdings.find(h => h.allocationPct === maxAlloc);
  const suggestions = [];

  if (maxAlloc > 50)
    suggestions.push(`${heavyCoin?.coinName} is ${maxAlloc.toFixed(0)}% of your portfolio. Consider reducing concentration risk.`);
  if (summary.holdings.length < 3)
    suggestions.push('Holding fewer than 3 coins increases volatility risk. Consider diversifying.');
  if (summary.holdings.some(h => h.profitPct < -20))
    suggestions.push('Some holdings are down 20%+. Re-evaluate if they still fit your strategy.');
  if (!suggestions.length)
    suggestions.push('Your portfolio is reasonably diversified. Monitor allocation as prices change.');

  let score = 7;
  if (summary.totalProfitPct > 20)       score += 2;
  else if (summary.totalProfitPct > 5)    score += 1;
  else if (summary.totalProfitPct < -20)  score -= 2;
  else if (summary.totalProfitPct < -5)   score -= 1;
  if (maxAlloc > 70) score -= 2;
  else if (maxAlloc > 50) score -= 1;
  if (summary.holdings.length >= 4) score += 1;
  score = Math.min(10, Math.max(1, score));

  const sorted = [...summary.holdings].sort((a, b) => a.profitPct - b.profitPct);

  return {
    healthScore: score,
    riskLevel: summary.risk.level,
    riskReason: `Largest holding is ${heavyCoin?.coinName} at ${maxAlloc.toFixed(1)}%.`,
    overallAnalysis: summary.totalProfitPct >= 0
      ? `Your portfolio is up ${summary.totalProfitPct.toFixed(2)}%. ${summary.holdings.length > 2 ? 'Diversification looks reasonable.' : 'Consider spreading into more assets.'}`
      : `Your portfolio is down ${Math.abs(summary.totalProfitPct).toFixed(2)}%. This is within normal crypto volatility — avoid panic selling.`,
    diversificationSuggestions: suggestions,
    overweightCoin: heavyCoin?.coinName || null,
    underperformingCoin: sorted[0]?.coinName || null,
    investmentAdvice: `Focus on your long-term strategy. ${summary.risk.level === 'High' || summary.risk.level === 'Very High' ? 'Your risk level is high — review position sizes.' : 'Risk levels appear manageable.'}`,
    beginnerExplanation: `Your portfolio is like a basket. ${suggestions[0] || 'A balanced mix of assets reduces risk.'}`,
    source: 'rule-based',
  };
};

// ─── Anthropic Claude analysis ────────────────────────────────────────────────
const analyzeWithClaude = async (summary) => {
  const Anthropic = require('@anthropic-ai/sdk');
  const client    = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const holdingLines = summary.holdings.map(h =>
    `- ${h.coinName} (${h.symbol}): ${h.allocationPct}% of portfolio | ` +
    `P/L: ${h.profitPct.toFixed(2)}% | 24h change: ${h.change24h.toFixed(2)}% | ` +
    `Invested: $${h.totalInvested.toFixed(2)} | Current: $${h.currentValue.toFixed(2)}`
  ).join('\n');

  const prompt = `You are a professional crypto portfolio advisor. Analyze this portfolio and return ONLY a valid JSON object with no markdown, no backticks, no extra text.

PORTFOLIO DATA:
- Total Invested: $${summary.totalInvested.toFixed(2)}
- Current Value:  $${summary.currentValue.toFixed(2)}
- Total P/L:      $${summary.totalProfit.toFixed(2)} (${summary.totalProfitPct.toFixed(2)}%)
- Risk Level:     ${summary.risk.level} (score: ${summary.risk.score}/10)
- Number of coins: ${summary.holdings.length}

HOLDINGS:
${holdingLines}

Return this exact JSON structure (no markdown):
{
  "healthScore": <integer 1-10>,
  "riskLevel": "<Low|Medium|High|Very High>",
  "riskReason": "<one concise sentence about the main risk factor>",
  "overallAnalysis": "<2-3 sentences on overall portfolio health and performance>",
  "diversificationSuggestions": ["<specific actionable suggestion 1>", "<specific actionable suggestion 2>"],
  "overweightCoin": "<coin name with highest concentration or null>",
  "underperformingCoin": "<worst performing coin name or null>",
  "investmentAdvice": "<2-3 sentences of specific educational advice based on current holdings>",
  "beginnerExplanation": "<2 simple sentences a beginner would understand>",
  "source": "claude"
}`;

  const message = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  });

  const text  = message.content[0].text.trim();
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
};

// ─── Main export ──────────────────────────────────────────────────────────────
const analyzePortfolio = async (portfolioSummary) => {
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      return await analyzeWithClaude(portfolioSummary);
    } catch (err) {
      console.warn('Claude API failed, falling back to rule-based:', err.message);
    }
  }
  return ruleBasedAdvice(portfolioSummary);
};

module.exports = { analyzePortfolio, generateMarketSignals };
