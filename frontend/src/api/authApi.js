import api from '@/api/axiosInstance';

export function loginRequest(credentials) {
  return api.post('/auth/login', credentials);
}

export function getCurrentUserRequest() {
  return api.get('/auth/me');
}
