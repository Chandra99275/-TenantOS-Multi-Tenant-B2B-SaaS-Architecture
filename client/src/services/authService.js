import { api } from './api';
export const authService = { login: body => api.post('/auth/login', body), register: body => api.post('/auth/register', body), forgotPassword: email => api.post('/auth/forgot-password', {email}), resetPassword: body => api.post('/auth/reset-password', body), logout: () => api.post('/auth/logout') };
