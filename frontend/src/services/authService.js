import { getCurrentUserRequest, loginRequest } from '@/api/authApi';
import { clearAccessToken, setAccessToken } from '@/utils/tokenManager';

function normalizeUserProfile(authData, profileData) {
  const firstName = profileData?.firstName || '';
  const lastName = profileData?.lastName || '';
  const fullName = `${firstName} ${lastName}`.trim() || authData?.email || profileData?.email || 'User';

  return {
    id: profileData?.id ?? authData?.employeeId ?? null,
    userId: authData?.userId ?? null,
    employeeCode: profileData?.employeeCode ?? null,
    firstName,
    lastName,
    fullName,
    email: profileData?.email ?? authData?.email ?? '',
    role: profileData?.role ?? authData?.role ?? null,
    designation: profileData?.designation ?? '',
    departmentId: profileData?.departmentId ?? null,
    departmentName: profileData?.departmentName ?? '',
    managerId: profileData?.managerId ?? null,
    managerName: profileData?.managerName ?? '',
    active: profileData?.active ?? true,
  };
}

export async function login(credentials) {
  const loginRes = await loginRequest(credentials);
  const authData = loginRes?.data?.data;

  if (!authData?.token) {
    throw new Error('Authentication succeeded without a valid token.');
  }

  setAccessToken(authData.token);

  try {
    const profileRes = await getCurrentUserRequest();
    const profileData = profileRes?.data?.data || null;
    return normalizeUserProfile(authData, profileData);
  } catch (error) {
    clearAccessToken();
    throw error;
  }
}

export function logout() {
  // Backend uses stateless JWT without a server-side revocation endpoint
  clearAccessToken();
}
