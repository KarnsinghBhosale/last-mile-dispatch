import type {
  Session,
  CurrentUser,
  Agent,
  Zone,
  RateCard,
  Parcel,
  Quote,
  Shipment,
  Detail,
  SMSLog,
} from '../types';
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

async function request<T = unknown>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('auth_token');

  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `HTTP error! status: ${response.status}`);
  }

  return data;
}

export const api = {
  // Auth
  login: (body: { email: string; password: string }) =>
    request<Session>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body: { email: string; password: string; name: string; role: 'CUSTOMER' | 'AGENT' }) =>
    request<Session>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => request<CurrentUser>('/auth/me'),
  updateAgentStatus: (body: { agentStatus: string }) =>
    request<CurrentUser>('/auth/agent/status', { method: 'PUT', body: JSON.stringify(body) }),
  getAgents: () => request<Agent[]>('/auth/agents'),

  // Zones
  getZones: () => request<Zone[]>('/zones'),
  createZone: (body: Omit<Zone, 'id'>) =>
    request<Zone>('/zones', { method: 'POST', body: JSON.stringify(body) }),
  updateZone: (id: string, body: Partial<Omit<Zone, 'id'>>) =>
    request<Zone>(`/zones/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteZone: (id: string) => request<unknown>(`/zones/${id}`, { method: 'DELETE' }),

  // Rate Cards
  getRateCards: () => request<RateCard[]>('/rate-cards'),
  configureRateCard: (body: RateCard) =>
    request<RateCard>('/rate-cards', { method: 'POST', body: JSON.stringify(body) }),

  // Orders
  estimateRate: (body: Parcel) =>
    request<Quote>('/orders/estimate', { method: 'POST', body: JSON.stringify(body) }),
  createOrder: (body: Parcel & { pickupAddress: string; dropAddress: string }) =>
    request<Shipment>('/orders', { method: 'POST', body: JSON.stringify(body) }),
  getOrders: (params?: { status?: string; zoneId?: string; agentId?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.append('status', params.status);
    if (params?.zoneId) searchParams.append('zoneId', params.zoneId);
    if (params?.agentId) searchParams.append('agentId', params.agentId);
    const query = searchParams.toString();
    return request<Shipment[]>(`/orders${query ? `?${query}` : ''}`);
  },
  getOrderById: (id: string) => request<Detail>(`/orders/${id}`),
  updateOrderStatus: (id: string, body: { status: string; notes?: string }) =>
    request<Shipment>(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify(body) }),
  rescheduleOrder: (id: string, body: { rescheduledDate: string }) =>
    request<Shipment>(`/orders/${id}/reschedule`, { method: 'POST', body: JSON.stringify(body) }),
  manuallyAssignAgent: (id: string, agentId: string) =>
    request<Shipment>(`/orders/${id}/assign`, { method: 'POST', body: JSON.stringify({ agentId }) }),
  triggerAutoAssign: (id: string) => request<Shipment>(`/orders/${id}/auto-assign`, { method: 'POST' }),

  // Developer utility
  getSimulatedSMS: () => request<SMSLog[]>('/dev/sms'),
};
