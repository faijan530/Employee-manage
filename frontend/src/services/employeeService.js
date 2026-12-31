import {
  assignManagerRequest,
  createEmployeeRequest,
  deactivateEmployeeRequest,
  getEmployeeByIdRequest,
  getEmployeesRequest,
  updateEmployeeRequest,
} from '@/api/employeeApi';
import { ROLES } from '@/constants/roles';

function cleanParams(rawParams) {
  const cleaned = {};
  Object.entries(rawParams).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      cleaned[key] = value;
    }
  });
  return cleaned;
}

export async function fetchEmployees(params = {}, signal = undefined) {
  const response = await getEmployeesRequest(cleanParams(params), signal);
  return response.data?.data;
}

export async function fetchEmployeeById(id, signal = undefined) {
  const response = await getEmployeeByIdRequest(id, signal);
  return response.data?.data;
}

export async function createEmployee(payload, idempotencyKey = undefined) {
  const response = await createEmployeeRequest(payload, idempotencyKey);
  return response.data?.data;
}

export async function updateEmployee(id, payload) {
  const response = await updateEmployeeRequest(id, payload);
  return response.data?.data;
}

export async function assignManager(id, managerId) {
  const response = await assignManagerRequest(id, { managerId: Number(managerId) });
  return response.data?.data;
}

export async function deactivateEmployee(id) {
  const response = await deactivateEmployeeRequest(id);
  return response.data?.data;
}

export async function fetchEligibleManagers(excludeEmployeeId = null, signal = undefined) {
  const pageData = await fetchEmployees(
    { active: true, page: 0, size: 100, sortBy: 'firstName', sortDir: 'asc' },
    signal
  );
  const employees = pageData?.content || [];
  return employees.filter((emp) => {
    const isEligibleRole = emp.role === ROLES.MANAGER || emp.role === ROLES.ADMIN;
    const isNotSelf = excludeEmployeeId == null || Number(emp.id) !== Number(excludeEmployeeId);
    return emp.active && isEligibleRole && isNotSelf;
  });
}

export async function fetchAdminDashboardStats(signal = undefined) {
  const [totalRes, activeRes, inactiveRes] = await Promise.all([
    fetchEmployees({ page: 0, size: 1 }, signal),
    fetchEmployees({ page: 0, size: 1, active: true }, signal),
    fetchEmployees({ page: 0, size: 1, active: false }, signal),
  ]);

  return {
    totalEmployees: totalRes?.totalElements ?? 0,
    activeEmployees: activeRes?.totalElements ?? 0,
    inactiveEmployees: inactiveRes?.totalElements ?? 0,
  };
}
