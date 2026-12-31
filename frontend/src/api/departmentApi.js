import api from '@/api/axiosInstance';

export function getDepartmentsRequest(signal = undefined) {
  return api.get('/departments', { signal });
}

export function getDepartmentByIdRequest(id, signal = undefined) {
  return api.get(`/departments/${id}`, { signal });
}
