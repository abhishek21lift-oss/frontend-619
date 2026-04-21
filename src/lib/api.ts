// src/lib/api.ts
// ─────────────────────────────────────────────────────────────
//  Central API client. All components import from here.
//  Automatically attaches the JWT from localStorage.
//  Throws an Error with the server's message on failure.
// ─────────────────────────────────────────────────────────────

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// ── Read token from localStorage (browser only) ──
function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

// ── Core fetch wrapper ──
async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as object || {}),
  };

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({ error: 'Invalid server response' }));

  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }

  return data as T;
}

// ─────────────────────────────────────────────────────────────
//  Auth
// ─────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    apiFetch<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  me: () => apiFetch<{ user: User }>('/api/auth/me'),

  createUser: (data: CreateUserInput) =>
    apiFetch('/api/auth/create-user', { method: 'POST', body: JSON.stringify(data) }),

  listUsers: () => apiFetch<User[]>('/api/auth/users'),

  toggleUser: (id: string) =>
    apiFetch(`/api/auth/users/${id}/toggle`, { method: 'PUT' }),

  changePassword: (currentPassword: string, newPassword: string) =>
    apiFetch('/api/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
};

// ─────────────────────────────────────────────────────────────
//  Dashboard
// ─────────────────────────────────────────────────────────────
export const dashboardApi = {
  summary: () => apiFetch<DashboardSummary>('/api/dashboard/summary'),
};

// ─────────────────────────────────────────────────────────────
//  Clients
// ─────────────────────────────────────────────────────────────
export const clientsApi = {
  list: (params?: ClientFilters) => {
    const q = new URLSearchParams(params as Record<string, string>).toString();
    return apiFetch<Client[]>(`/api/clients${q ? '?' + q : ''}`);
  },
  get: (id: string) => apiFetch<Client>(`/api/clients/${id}`),
  create: (data: Partial<Client>) =>
    apiFetch<{ client: Client }>('/api/clients', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<Client>) =>
    apiFetch<{ client: Client }>(`/api/clients/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) =>
    apiFetch(`/api/clients/${id}`, { method: 'DELETE' }),
};

// ─────────────────────────────────────────────────────────────
//  Trainers
// ─────────────────────────────────────────────────────────────
export const trainersApi = {
  list: () => apiFetch<Trainer[]>('/api/trainers'),
  get: (id: string) => apiFetch<Trainer>(`/api/trainers/${id}`),
  create: (data: Partial<Trainer>) =>
    apiFetch<{ trainer: Trainer }>('/api/trainers', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<Trainer>) =>
    apiFetch<{ trainer: Trainer }>(`/api/trainers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) =>
    apiFetch(`/api/trainers/${id}`, { method: 'DELETE' }),
};

// ─────────────────────────────────────────────────────────────
//  Payments
// ─────────────────────────────────────────────────────────────
export const paymentsApi = {
  list: (params?: PaymentFilters) => {
    const q = new URLSearchParams(params as Record<string, string>).toString();
    return apiFetch<Payment[]>(`/api/payments${q ? '?' + q : ''}`);
  },
  create: (data: Partial<Payment>) =>
    apiFetch<{ payment: Payment }>('/api/payments', { method: 'POST', body: JSON.stringify(data) }),
  delete: (id: string) =>
    apiFetch(`/api/payments/${id}`, { method: 'DELETE' }),
};

// ─────────────────────────────────────────────────────────────
//  TypeScript Types
// ─────────────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'trainer';
  trainer_id?: string;
  is_active?: boolean;
  last_login?: string;
  created_at?: string;
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'trainer';
  trainer_id?: string;
}

export interface Client {
  id: string;
  client_id: string;
  name: string;
  mobile?: string;
  email?: string;
  gender?: string;
  dob?: string;
  trainer_id?: string;
  trainer_name?: string;
  pt_start_date?: string;
  pt_end_date?: string;
  package_type?: string;
  base_amount: number;
  discount: number;
  final_amount: number;
  paid_amount: number;
  balance_amount: number;
  payment_method?: string;
  status: 'active' | 'expired' | 'frozen';
  weight?: number;
  notes?: string;
  created_at: string;
}

export interface Trainer {
  id: string;
  name: string;
  mobile?: string;
  email?: string;
  role?: string;
  joining_date?: string;
  salary?: number;
  incentive_rate?: number;
  specialization?: string;
  status: 'active' | 'inactive';
  active_clients?: number;
  total_clients?: number;
  month_revenue?: number;
  all_time_revenue?: number;
  month_incentive?: number;
}

export interface Payment {
  id: string;
  client_id: string;
  client_name?: string;
  trainer_id?: string;
  trainer_name?: string;
  amount: number;
  method: 'CASH' | 'UPI' | 'CARD' | 'BANK_TRANSFER';
  date: string;
  receipt_no?: string;
  package_type?: string;
  notes?: string;
  created_at: string;
}

export interface DashboardSummary {
  clients: { active: string; expired: string; total: string };
  revenue: { month: string; year: string; total: string };
  expiring_soon: number;
  total_dues: number;
  recent_payments: Payment[];
  monthly_chart: { month: string; revenue: number }[];
}

export interface ClientFilters {
  search?: string;
  status?: string;
  trainer_id?: string;
  dues?: string;
}

export interface PaymentFilters {
  client_id?: string;
  trainer_id?: string;
  from?: string;
  to?: string;
}
