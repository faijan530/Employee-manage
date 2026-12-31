import { getDepartmentByIdRequest, getDepartmentsRequest } from '@/api/departmentApi';

export async function fetchDepartments(signal = undefined) {
  const response = await getDepartmentsRequest(signal);
  return response.data?.data || [];
}

export async function fetchDepartmentById(id, signal = undefined) {
  const response = await getDepartmentByIdRequest(id, signal);
  return response.data?.data;
}
