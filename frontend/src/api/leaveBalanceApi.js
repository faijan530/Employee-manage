import api from '@/api/axiosInstance';

export function getMyLeaveBalancesRequest(year = undefined, signal = undefined) {
  const params = year ? { year } : undefined;
  return api.get('/leave-balances/me', { params, signal });
}

export function getEmployeeLeaveBalancesRequest(employeeId, year = undefined, signal = undefined) {
  const params = year ? { year } : undefined;
  return api.get(`/leave-balances/employee/${employeeId}`, { params, signal });
}
