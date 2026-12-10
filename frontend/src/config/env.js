const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

export const FRONTEND_CONFIG = {
  apiBaseUrl: rawApiUrl || (typeof window !== 'undefined' ? window.location.origin : ''),
  requestTimeoutMs: 60000,
  tokenStorageKey: 'token',
  limits: {
    maxImageBytes: 2 * 1024 * 1024,
    maxReportBytes: 8 * 1024 * 1024
  }
};

export default FRONTEND_CONFIG;
