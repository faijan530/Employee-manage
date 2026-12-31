import api from '@/api/axiosInstance';

export function getTeamEmployeesRequest(params = {}, signal = undefined) {
  return api.get('/employees/team', { params, signal });
}

export function getPendingTeamLeavesRequest(params = {}, signal = undefined) {
  return api.get('/leaves/team/pending', { params, signal });
}

export function approveLeaveRequest(id) {
  return api.patch(`/leaves/${id}/approve`);
}

export function rejectLeaveRequest(id, payload) {
  return api.patch(`/leaves/${id}/reject`, payload);
}

export function getMyLeavesRequest(params = {}, signal = undefined) {
  return api.get('/leaves/me', { params, signal });
}

export function submitLeaveRequest(payload, idempotencyKey = undefined) {
  const headers = idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined;
  return api.post('/leaves', payload, { headers });
}

export function cancelLeaveRequest(id) {
  return api.patch(`/leaves/${id}/cancel`);
}

export function getLeaveByIdRequest(id, signal = undefined) {
  return api.get(`/leaves/${id}`, { signal });
}
