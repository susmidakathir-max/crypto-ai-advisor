import api from './api';

export const portfolioService = {
  // Get all holdings for logged-in user
  getAll: async () => {
    const res = await api.get('/portfolio');
    return res.data; // { success, count, data: [] }
  },

  // Add a new holding
  add: async (holdingData) => {
    const res = await api.post('/portfolio', holdingData);
    return res.data; // { success, data: holding }
  },

  // Update an existing holding
  update: async (id, holdingData) => {
    const res = await api.put(`/portfolio/${id}`, holdingData);
    return res.data;
  },

  // Delete a holding
  delete: async (id) => {
    const res = await api.delete(`/portfolio/${id}`);
    return res.data;
  },
};
