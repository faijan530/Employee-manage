const rawApiUrl = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

if (!rawApiUrl && import.meta.env.PROD) {
  throw new Error('VITE_API_BASE_URL environment variable is required in production builds.');
}

const resolvedApiUrl = rawApiUrl || 'http://localhost:8080/api/v1';

export const env = {
  apiBaseUrl: resolvedApiUrl.endsWith('/api/v1') ? resolvedApiUrl : `${resolvedApiUrl}/api/v1`,
  appName: import.meta.env.VITE_APP_NAME || 'ELMS',
};
