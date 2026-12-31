import {
  getEmployeeLeaveBalancesRequest,
  getMyLeaveBalancesRequest,
} from '@/api/leaveBalanceApi';

export async function fetchMyLeaveBalances(year = undefined, signal = undefined) {
  const response = await getMyLeaveBalancesRequest(year, signal);
  return response.data?.data || [];
}

export async function fetchEmployeeLeaveBalances(employeeId, year = undefined, signal = undefined) {
  const response = await getEmployeeLeaveBalancesRequest(employeeId, year, signal);
  return response.data?.data || [];
}
