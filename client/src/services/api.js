import axios from 'axios';
export const api = axios.create({ baseURL: (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1').replace(/\/+$/, ''), timeout: 10000, withCredentials: true });
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token') || localStorage.getItem('accessToken') || localStorage.getItem('authToken') || localStorage.getItem('tenantos_access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  const tenant = localStorage.getItem('tenantos_tenant_id') || localStorage.getItem('tenantId');
  if (tenant) config.headers['X-Tenant-ID'] = tenant;
  return config;
});
api.interceptors.response.use(r => r, async error => {
  if (error.response?.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('authToken');
    localStorage.removeItem('tenantos_access_token');
    window.dispatchEvent(new Event('tenantos:unauthorized'));
  }
  return Promise.reject(error);
});
