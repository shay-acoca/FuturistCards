const BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors || [];
  }
  // 0: network failure or timeout. 503: the API is up but its database is not.
  // Either way the app keeps working with bundled data and device drafts.
  get offline() {
    return this.status === 0 || this.status === 503;
  }
}

// fetch with a timeout. Network failures become ApiError(status 0) so callers can fall back.
export async function api(path, { method = 'GET', body, token, timeout = 15000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(`${BASE}${path}`, {
      method,
      signal: controller.signal,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 204) return null;
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(data.message || `Request failed (${res.status})`, res.status, data.errors);
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('The server could not be reached', 0);
  } finally {
    clearTimeout(timer);
  }
}

// Render's free plan sleeps when idle: the first request can take up to a minute.
export async function wakeApi(timeout = 60000) {
  try {
    const health = await api('/health', { timeout });
    return health.database === 'connected' ? 'online' : 'degraded';
  } catch {
    return 'offline';
  }
}
