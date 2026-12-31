import api from '@/api/axiosInstance';

export function getEmployeesRequest(params = {}, signal = undefined) {
  return api.get('/employees', { params, signal });
}

export function getEmployeeByIdRequest(id, signal = undefined) {
  return api.get(`/employees/${id}`, { signal });
}

export function createEmployeeRequest(payload, idempotencyKey = undefined) {
  const headers = idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined;
  return api.post('/employees', payload, { headers });
}

export function updateEmployeeRequest(id, payload) {
  return api.put(`/employees/${id}`, payload);
}

export function assignManagerRequest(id, payload) {
  return api.patch(`/employees/${id}/manager`, payload);
}

export function deactivateEmployeeRequest(id) {
  return api.patch(`/employees/${id}/deactivate`);
}
