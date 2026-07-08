const axios = require('axios');

const BASE_URL = process.env.COINGECKO_API_URL || 'https://api.coingecko.com/api/v3';
const client   = axios.create({ baseURL: BASE_URL, timeout: 15000, headers: { Accept: 'application/json' } });

// ─── Simple in-memory cache (60 second TTL) ───────────────────────────────────
const cache = new Map();
const CACHE_TTL = 60 * 1000; // 60 seconds

const cached = async (key, fn) => {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.ts < CACHE_TTL) return hit.data;
  const data = await fn();
  cache.set(key, { data, ts: Date.now() });
  return data;
};

// ─── Small delay helper to avoid burst rate limits ───────────────────────────
const delay = (ms) => new Promise(r => setTimeout(r, ms));

const getLivePrices = async (coinIds, currency = 'usd') => {
  const key = `prices:${coinIds.sort().join(',')}:${currency}`;
  return cached(key, async () => {
    const res = await client.get('/coins/markets', {
      params: {
        vs_currency: currency,
        ids: coinIds.join(','),
        order: 'market_cap_desc',
        per_page: coinIds.length,
        page: 1,
        sparkline: false,
        price_change_percentage: '24h,7d',
      },
    });
    return res.data;
  });
};

const getTopCoins = async (currency = 'usd', perPage = 20) => {
  const key = `top:${currency}:${perPage}`;
  return cached(key, async () => {
    await delay(500); // small delay to avoid burst
    const res = await client.get('/coins/markets', {
      params: {
        vs_currency: currency,
        order: 'market_cap_desc',
        per_page: perPage,
        page: 1,
        sparkline: false,
        price_change_percentage: '24h,7d',
      },
    });
    return res.data;
  });
};

const searchCoins = async (query) => {
  const key = `search:${query}`;
  return cached(key, async () => {
    const res = await client.get('/search', { params: { query } });
    return res.data.coins?.slice(0, 10) || [];
  });
};

const getHistoricalData = async (coinId, days = 30, currency = 'usd') => {
  const key = `history:${coinId}:${days}:${currency}`;
  return cached(key, async () => {
    await delay(300);
    const res = await client.get(`/coins/${coinId}/market_chart`, {
      params: { vs_currency: currency, days, interval: days <= 1 ? 'hourly' : 'daily' },
    });
    return res.data;
  });
};

module.exports = { getLivePrices, getTopCoins, searchCoins, getHistoricalData };
