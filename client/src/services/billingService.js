import { api } from './api';
export const billingService = { overview: () => api.get('/billing/overview'), history: () => api.get('/billing/invoices'), changePlan: plan => api.post('/billing/checkout-session', {plan}) };
