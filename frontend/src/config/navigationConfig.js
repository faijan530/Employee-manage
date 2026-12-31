import {
  Building2,
  CalendarDays,
  CalendarPlus,
  CheckSquare,
  LayoutDashboard,
  UserCircle,
  Users,
  Wallet,
} from 'lucide-react';
import { ROLES } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';

export const NAVIGATION_ITEMS = [
  // Admin
  { id: 'admin-dashboard', label: 'Dashboard', icon: LayoutDashboard, path: ROUTES.ADMIN_DASHBOARD, allowedRoles: [ROLES.ADMIN] },
  { id: 'admin-employees', label: 'Employees', icon: Users, path: ROUTES.ADMIN_EMPLOYEES, allowedRoles: [ROLES.ADMIN] },
  { id: 'admin-departments', label: 'Departments', icon: Building2, path: ROUTES.ADMIN_DEPARTMENTS, allowedRoles: [ROLES.ADMIN] },
  { id: 'admin-leave-approvals', label: 'Leave Approvals', icon: CheckSquare, path: ROUTES.ADMIN_LEAVE_APPROVALS, allowedRoles: [ROLES.ADMIN] },
  { id: 'admin-leave-balances', label: 'Leave Balances', icon: Wallet, path: ROUTES.ADMIN_LEAVE_BALANCES, allowedRoles: [ROLES.ADMIN] },
  { id: 'admin-profile', label: 'My Profile', icon: UserCircle, path: ROUTES.ADMIN_PROFILE, allowedRoles: [ROLES.ADMIN] },

  // Manager
  { id: 'manager-dashboard', label: 'Dashboard', icon: LayoutDashboard, path: ROUTES.MANAGER_DASHBOARD, allowedRoles: [ROLES.MANAGER] },
  { id: 'manager-team', label: 'My Team', icon: Users, path: ROUTES.MANAGER_TEAM, allowedRoles: [ROLES.MANAGER] },
  { id: 'manager-approvals', label: 'Leave Approvals', icon: CheckSquare, path: ROUTES.MANAGER_LEAVE_APPROVALS, allowedRoles: [ROLES.MANAGER] },
  { id: 'manager-leave-balance', label: 'My Leave Balance', icon: Wallet, path: ROUTES.MANAGER_LEAVE_BALANCE, allowedRoles: [ROLES.MANAGER] },
  { id: 'manager-apply-leave', label: 'Apply Leave', icon: CalendarPlus, path: ROUTES.MANAGER_APPLY_LEAVE, allowedRoles: [ROLES.MANAGER] },
  { id: 'manager-leave-history', label: 'Leave History', icon: CalendarDays, path: ROUTES.MANAGER_LEAVE_HISTORY, allowedRoles: [ROLES.MANAGER] },
  { id: 'manager-profile', label: 'My Profile', icon: UserCircle, path: ROUTES.MANAGER_PROFILE, allowedRoles: [ROLES.MANAGER] },

  // Employee
  { id: 'employee-dashboard', label: 'Dashboard', icon: LayoutDashboard, path: ROUTES.EMPLOYEE_DASHBOARD, allowedRoles: [ROLES.EMPLOYEE] },
  { id: 'employee-profile', label: 'My Profile', icon: UserCircle, path: ROUTES.EMPLOYEE_PROFILE, allowedRoles: [ROLES.EMPLOYEE] },
  { id: 'employee-apply-leave', label: 'Apply Leave', icon: CalendarPlus, path: ROUTES.EMPLOYEE_APPLY_LEAVE, allowedRoles: [ROLES.EMPLOYEE] },
  { id: 'employee-leave-balance', label: 'Leave Balance', icon: Wallet, path: ROUTES.EMPLOYEE_LEAVE_BALANCE, allowedRoles: [ROLES.EMPLOYEE] },
  { id: 'employee-leave-history', label: 'Leave History', icon: CalendarDays, path: ROUTES.EMPLOYEE_LEAVE_HISTORY, allowedRoles: [ROLES.EMPLOYEE] },
];

export function getNavigationForRole(role) {
  if (!role) return [];
  return NAVIGATION_ITEMS.filter((item) => item.allowedRoles.includes(role));
}

export function findNavItemByPath(pathname, role) {
  const items = getNavigationForRole(role);
  return items.find((item) => pathname === item.path || pathname.startsWith(`${item.path}/`)) || null;
}
