import api from './api';

export const alertService = {
  getAll:   async ()     => (await api.get('/alerts')).data,
  create:   async (data) => (await api.post('/alerts', data)).data,
  delete:   async (id)   => (await api.delete(`/alerts/${id}`)).data,
  toggle:   async (id)   => (await api.put(`/alerts/${id}/toggle`)).data,
  check:    async (prices) => (await api.post('/alerts/check', { prices })).data,
};
