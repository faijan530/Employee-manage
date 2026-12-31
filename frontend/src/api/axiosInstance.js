import axios from 'axios';
import { env } from '@/config/env';
import { clearAccessToken, getAccessToken } from '@/utils/tokenManager';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null;
}

function isSameApiOrigin(config) {
  const url = config?.url || '';
  if (!/^https?:\/\//i.test(url)) {
    return true;
  }
  return url.startsWith(env.apiBaseUrl);
}

const api = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token && isSameApiOrigin(config)) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url || '';
    const isLoginRequest = requestUrl.includes('/auth/login');

    // Only clear session for 401 on authenticated requests (never on login failure or 403)
    if (status === 401 && !isLoginRequest && getAccessToken()) {
      clearAccessToken();
      unauthorizedHandler?.();
    }

    if (error.code === 'ECONNABORTED') {
      error.friendlyMessage = 'Request timed out. Please try again.';
    } else if (!error.response) {
      error.friendlyMessage = 'Unable to reach the server. Please verify the backend is running.';
    } else if (status >= 500) {
      error.friendlyMessage = 'Server error occurred. Please try again later.';
    } else if (status === 403) {
      error.friendlyMessage =
        error.response?.data?.message || 'You do not have permission to perform this action.';
    } else {
      error.friendlyMessage =
        error.response?.data?.message || 'Unable to complete the request.';
    }

    return Promise.reject(error);
  }
);

export default api;
