import { api } from './api';
export const organizationService = { list: () => api.get('/organizations'), getById: id => api.get(`/organizations/${id}`), create: body => api.post('/organizations', body), update: (id, body) => api.put(`/organizations/${id}`, body), remove: id => api.delete(`/organizations/${id}`) };
