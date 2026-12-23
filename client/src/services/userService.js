import { api } from './api';
export const userService = { list: params => api.get('/users', {params}), getById: id => api.get(`/users/${id}`), create: body => api.post('/users', body), update: (id, body) => api.put(`/users/${id}`, body), remove: id => api.delete(`/users/${id}`) };
