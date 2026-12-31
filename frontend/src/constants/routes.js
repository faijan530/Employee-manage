import { ROLES } from './roles';

export const ROUTES = {
  ROOT: '/',
  LOGIN: '/login',
  FORBIDDEN: '/403',

  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_EMPLOYEES: '/admin/employees',
  ADMIN_EMPLOYEE_NEW: '/admin/employees/new',
  ADMIN_EMPLOYEE_DETAIL: '/admin/employees/:id',
  ADMIN_EMPLOYEE_EDIT: '/admin/employees/:id/edit',
  ADMIN_DEPARTMENTS: '/admin/departments',
  ADMIN_LEAVE_APPROVALS: '/admin/leave-approvals',
  ADMIN_LEAVE_BALANCES: '/admin/leave-balances',
  ADMIN_PROFILE: '/admin/profile',

  MANAGER_DASHBOARD: '/manager/dashboard',
  MANAGER_TEAM: '/manager/team',
  MANAGER_LEAVE_APPROVALS: '/manager/leave-approvals',
  MANAGER_LEAVE_BALANCE: '/manager/leave-balance',
  MANAGER_APPLY_LEAVE: '/manager/apply-leave',
  MANAGER_LEAVE_HISTORY: '/manager/leave-history',
  MANAGER_PROFILE: '/manager/profile',

  EMPLOYEE_DASHBOARD: '/employee/dashboard',
  EMPLOYEE_PROFILE: '/employee/profile',
  EMPLOYEE_APPLY_LEAVE: '/employee/apply-leave',
  EMPLOYEE_LEAVE_BALANCE: '/employee/leave-balance',
  EMPLOYEE_LEAVE_HISTORY: '/employee/leave-history',
};

export function getHomeRouteForRole(role) {
  switch (role) {
    case ROLES.ADMIN:
      return ROUTES.ADMIN_DASHBOARD;
    case ROLES.MANAGER:
      return ROUTES.MANAGER_DASHBOARD;
    case ROLES.EMPLOYEE:
      return ROUTES.EMPLOYEE_DASHBOARD;
    default:
      return ROUTES.FORBIDDEN;
  }
}

export function getProfileRouteForRole(role) {
  switch (role) {
    case ROLES.ADMIN:
      return ROUTES.ADMIN_PROFILE;
    case ROLES.MANAGER:
      return ROUTES.MANAGER_PROFILE;
    case ROLES.EMPLOYEE:
      return ROUTES.EMPLOYEE_PROFILE;
    default:
      return null;
  }
}
