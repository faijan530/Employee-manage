import { ROLES } from './roles';

export const ROUTES = {
  LOGIN: '/login',
  UNAUTHORIZED: '/unauthorized',
  FORBIDDEN: '/forbidden',

  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_EMPLOYEES: '/admin/employees',
  ADMIN_EMPLOYEE_DETAIL: '/admin/employees/:id',
  ADMIN_DEPARTMENTS: '/admin/departments',

  MANAGER_DASHBOARD: '/manager/dashboard',
  MANAGER_TEAM: '/manager/team',
  MANAGER_APPROVALS: '/manager/approvals',

  EMPLOYEE_DASHBOARD: '/employee/dashboard',
  MY_LEAVES: '/leaves',
  PROFILE: '/profile',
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
      return ROUTES.LOGIN;
  }
}
