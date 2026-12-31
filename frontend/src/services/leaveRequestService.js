import {
  approveLeaveRequest,
  cancelLeaveRequest,
  getLeaveByIdRequest,
  getMyLeavesRequest,
  getPendingTeamLeavesRequest,
  getTeamEmployeesRequest,
  rejectLeaveRequest,
  submitLeaveRequest,
} from '@/api/leaveRequestApi';

function cleanParams(rawParams) {
  const cleaned = {};
  Object.entries(rawParams).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      cleaned[key] = value;
    }
  });
  return cleaned;
}

export async function fetchTeamEmployees(params = {}, signal = undefined) {
  const response = await getTeamEmployeesRequest(cleanParams(params), signal);
  return response.data?.data;
}

export async function fetchPendingTeamLeaves(params = {}, signal = undefined) {
  const response = await getPendingTeamLeavesRequest(cleanParams(params), signal);
  return response.data?.data;
}

export async function approveLeave(id) {
  const response = await approveLeaveRequest(id);
  return response.data?.data;
}

export async function rejectLeave(id, rejectionReason) {
  const response = await rejectLeaveRequest(id, { rejectionReason: rejectionReason.trim() });
  return response.data?.data;
}

export async function fetchMyLeaves(params = {}, signal = undefined) {
  const response = await getMyLeavesRequest(cleanParams(params), signal);
  return response.data?.data;
}

export async function createLeave(payload, idempotencyKey = undefined) {
  const response = await submitLeaveRequest(payload, idempotencyKey);
  return response.data?.data;
}

export async function cancelLeave(id) {
  const response = await cancelLeaveRequest(id);
  return response.data?.data;
}

export async function fetchLeaveById(id, signal = undefined) {
  const response = await getLeaveByIdRequest(id, signal);
  return response.data?.data;
}
