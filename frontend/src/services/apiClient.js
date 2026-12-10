import axios from 'axios';
import FRONTEND_CONFIG from '../config/env';

export const API_BASE_URL = FRONTEND_CONFIG.apiBaseUrl;

export function getStoredToken() {
  try {
    return localStorage.getItem(FRONTEND_CONFIG.tokenStorageKey);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(FRONTEND_CONFIG.tokenStorageKey, token);
    } else {
      localStorage.removeItem(FRONTEND_CONFIG.tokenStorageKey);
    }
  } catch {
    // Ignore storage failures in restricted contexts
  }
}

export function getFileUrl(filename) {
  if (!filename) return '';
  if (filename.startsWith('data:') || filename.startsWith('http')) return filename;
  return `${API_BASE_URL}/api/uploads/${filename}`;
}

export function normalizeApiError(error) {
  if (error?.code === 'ECONNREFUSED' || error?.code === 'ERR_NETWORK') {
    const connErr = new Error('System connectivity issue - Please ensure the backend server is operational');
    connErr.status = 0;
    return connErr;
  }

  const message =
    error?.response?.data?.message ||
    error?.response?.data?.msg ||
    error?.response?.data?.error ||
    error?.message ||
    'Request failed';

  const normalized = new Error(message);
  normalized.status = error?.response?.status;
  normalized.response = error?.response;
  return normalized;
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: FRONTEND_CONFIG.requestTimeoutMs
});

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(normalizeApiError(error))
);

export default apiClient;
