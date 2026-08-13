// Servicios de API para Autenticación
import client from './client';

export const authApi = {
  login: async (email, password) => {
    const response = await client.post('/auth/login', { email, password });
    return response.data;
  },
  getProfile: async () => {
    const response = await client.get('/auth/me');
    return response.data;
  },
  changePassword: async (currentPassword, newPassword) => {
    const response = await client.put('/auth/change-password', { currentPassword, newPassword });
    return response.data;
  },
};