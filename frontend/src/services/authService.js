import apiClient from './apiClient';

export const authService = {
  async login(email, password) {
    const res = await apiClient.post('/api/users/login', { email, password });
    return res.data;
  },

  async register(userData) {
    const res = await apiClient.post('/api/users/register', userData);
    return res.data;
  },

  async getMe() {
    const res = await apiClient.get('/api/users/me');
    return res.data;
  }
};

export default authService;
