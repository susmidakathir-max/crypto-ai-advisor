import api from './api';

export const authService = {
  /**
   * Register a new user.
   * @param {{ name: string, email: string, password: string }} data
   */
  signup: async (data) => {
    const res = await api.post('/auth/signup', data);
    return res.data; // { success, token, user }
  },

  /**
   * Log in an existing user.
   * @param {{ email: string, password: string }} data
   */
  login: async (data) => {
    const res = await api.post('/auth/login', data);
    return res.data; // { success, token, user }
  },

  /**
   * Fetch the authenticated user's profile.
   * The token is attached automatically by the Axios interceptor.
   */
  getMe: async () => {
    const res = await api.get('/auth/me');
    return res.data; // { success, user }
  },
};
