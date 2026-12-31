import { getEmployeeLeaveBalancesRequest } from '@/api/leaveBalanceApi';

export async function fetchEmployeeLeaveBalances(employeeId, year = undefined, signal = undefined) {
  const response = await getEmployeeLeaveBalancesRequest(employeeId, year, signal);
  return response.data?.data || [];
}
