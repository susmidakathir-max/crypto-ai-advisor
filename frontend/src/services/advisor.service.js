import api from './api';

export const advisorService = {
  analyze: async () => {
    const res = await api.post('/advisor/analyze');
    return res.data;
  },
};
