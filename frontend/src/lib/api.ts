import { getStorageItem, removeStorageItem } from './storage';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const AUTH_TOKEN_KEY = 'joraiq_token';
export const AUTH_USER_KEY = 'joraiq_user';

export class ApiError extends Error {
  statusCode: number;
  data: unknown;

  constructor(message: string, statusCode: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.data = data;
  }
}

function extractErrorMessage(data: unknown, status: number): string {
  const fallback = `Request failed with status ${status}`;
  if (!data || typeof data !== 'object') return fallback;

  const record = data as Record<string, unknown>;
  if (typeof record.message === 'string') return record.message;
  if (Array.isArray(record.message)) return record.message.join(', ');

  if (record.error && typeof record.error === 'string') return record.error;
  if (record.error && typeof record.error === 'object') {
    const errObj = record.error as Record<string, unknown>;
    if (typeof errObj.message === 'string') return errObj.message;
    if (Array.isArray(errObj.message)) return errObj.message.join(', ');
    if (typeof errObj.details === 'string') return errObj.details;
    if (Array.isArray(errObj.details)) return errObj.details.join(', ');
  }

  return fallback;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getStorageItem(AUTH_TOKEN_KEY);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const response = await fetch(`${API_BASE_URL}${cleanEndpoint}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type');
  const data =
    contentType && contentType.includes('application/json')
      ? await response.json()
      : await response.text();

  if (!response.ok) {
    if (response.status === 401 && typeof window !== 'undefined') {
      removeStorageItem(AUTH_TOKEN_KEY);
      removeStorageItem(AUTH_USER_KEY);
    }
    throw new ApiError(extractErrorMessage(data, response.status), response.status, data);
  }

  if (data && typeof data === 'object' && data.success === true && 'data' in data) {
    return data.data as T;
  }

  return data as T;
}

export const api = {
  get: <T>(endpoint: string, options?: RequestInit) =>
    request<T>(endpoint, { method: 'GET', ...options }),

  post: <T>(endpoint: string, body?: unknown, options?: RequestInit) =>
    request<T>(endpoint, {
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...options,
    }),

  delete: <T>(endpoint: string, options?: RequestInit) =>
    request<T>(endpoint, { method: 'DELETE', ...options }),
};
