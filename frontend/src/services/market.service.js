import api from './api';

export const marketService = {
  getTop20:         async ()      => (await api.get('/market/top')).data,
  getPricesForCoins:async (ids)   => (await api.get(`/market/prices?ids=${ids.join(',')}`)).data,
  search:           async (q)     => (await api.get(`/market/search?q=${encodeURIComponent(q)}`)).data,
  getHistory:       async (ids, days=30) => (await api.get(`/market/history?ids=${ids.join(',')}&days=${days}`)).data,
};
