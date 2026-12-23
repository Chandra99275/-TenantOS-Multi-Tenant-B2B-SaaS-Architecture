import { api } from './api';
export const roleService = { list: () => api.get('/roles'), create: body => api.post('/roles', body), update: (id, body) => api.patch(`/roles/${id}`, body), remove: id => api.delete(`/roles/${id}`) };
