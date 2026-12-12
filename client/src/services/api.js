import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  const isAdminReq = config.url?.includes('/admin');
  const token = localStorage.getItem(isAdminReq ? 'richa_admin_token' : 'richa_user_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use((response) => {
  if (response.data?.token) {
    const isAdminRes = response.config.url?.includes('/admin');
    localStorage.setItem(isAdminRes ? 'richa_admin_token' : 'richa_user_token', response.data.token);
  }
  if (response.config.url?.includes('/logout')) {
    const isAdminLogout = response.config.url?.includes('/admin');
    localStorage.removeItem(isAdminLogout ? 'richa_admin_token' : 'richa_user_token');
  }
  return response;
});

export default api;
