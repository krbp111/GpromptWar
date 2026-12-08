import { EcosystemState } from './types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  getHealth: () =>
    request<{ ok: boolean; geminiConfigured: boolean; phonePeConfigured: boolean }>('/api/health'),
  getState: () => request<EcosystemState>('/api/state'),
  login: (payload: { email?: string; role?: string }) =>
    request<{ user: EcosystemState['users'][0]; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  register: (payload: { name: string; email: string; role: string; preferredLanguage?: string }) =>
    request<{ user: EcosystemState['users'][0]; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createBusiness: (payload: Record<string, unknown>) =>
    request('/api/businesses', { method: 'POST', body: JSON.stringify(payload) }),
  updateBusiness: (id: string, payload: Record<string, unknown>) =>
    request(`/api/businesses/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  createProduct: (payload: Record<string, unknown>) =>
    request('/api/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id: string, payload: Record<string, unknown>) =>
    request(`/api/products/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteProduct: (id: string) => request(`/api/products/${id}`, { method: 'DELETE' }),
  createOrder: (payload: Record<string, unknown>) =>
    request('/api/orders', { method: 'POST', body: JSON.stringify(payload) }),
  updateOrder: (id: string, payload: Record<string, unknown>) =>
    request(`/api/orders/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  createBooking: (payload: Record<string, unknown>) =>
    request('/api/bookings', { method: 'POST', body: JSON.stringify(payload) }),
  updateBooking: (id: string, payload: Record<string, unknown>) =>
    request(`/api/bookings/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  createEnquiry: (payload: Record<string, unknown>) =>
    request('/api/enquiries', { method: 'POST', body: JSON.stringify(payload) }),
  updateEnquiry: (id: string, payload: Record<string, unknown>) =>
    request(`/api/enquiries/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  createReview: (payload: Record<string, unknown>) =>
    request('/api/reviews', { method: 'POST', body: JSON.stringify(payload) }),
  updateReview: (id: string, payload: Record<string, unknown>) =>
    request(`/api/reviews/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  createMallShop: (payload: Record<string, unknown>) =>
    request('/api/mall/shops', { method: 'POST', body: JSON.stringify(payload) }),
  createStaffTask: (payload: Record<string, unknown>) =>
    request('/api/staff/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  updateStaffTask: (id: string, payload: Record<string, unknown>) =>
    request(`/api/staff/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  createCampaign: (payload: Record<string, unknown>) =>
    request('/api/campaigns', { method: 'POST', body: JSON.stringify(payload) }),
  upgradeSubscription: (payload: { businessId: string; planId: string }) =>
    request('/api/subscriptions/upgrade', { method: 'POST', body: JSON.stringify(payload) }),
  generateAiMarketing: (payload: Record<string, unknown>) =>
    request<{
      mode: string;
      remainingCredits: number | null;
      content: {
        headline: string;
        subheadline: string;
        instagramCaption: string;
        linkedinPost: string;
        whatsappMessage: string;
        productDescription: string;
        recommendedDiscount: string;
        campaignIdea: string;
        segmentInsight: string;
      };
    }>('/api/ai/generate', { method: 'POST', body: JSON.stringify(payload) }),
  initiatePhonePe: (payload: { amountINR: number; orderId?: string; customerId?: string }) =>
    request<{
      mode: string;
      txnId: string;
      status?: string;
      message?: string;
      note?: string;
    }>('/api/payments/phonepe/initiate', { method: 'POST', body: JSON.stringify(payload) }),
};
