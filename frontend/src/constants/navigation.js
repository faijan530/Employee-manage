import {
  Building2,
  CalendarDays,
  CheckSquare,
  LayoutDashboard,
  UserCircle,
  Users,
} from 'lucide-react';
import { ROLES } from './roles';
import { ROUTES } from './routes';

export const NAV_ITEMS_BY_ROLE = {
  [ROLES.ADMIN]: [
    { label: 'Dashboard', to: ROUTES.ADMIN_DASHBOARD, icon: LayoutDashboard },
    { label: 'Employees', to: ROUTES.ADMIN_EMPLOYEES, icon: Users },
    { label: 'Departments', to: ROUTES.ADMIN_DEPARTMENTS, icon: Building2 },
    { label: 'My Leaves', to: ROUTES.MY_LEAVES, icon: CalendarDays },
    { label: 'Profile', to: ROUTES.PROFILE, icon: UserCircle },
  ],
  [ROLES.MANAGER]: [
    { label: 'Dashboard', to: ROUTES.MANAGER_DASHBOARD, icon: LayoutDashboard },
    { label: 'My Team', to: ROUTES.MANAGER_TEAM, icon: Users },
    { label: 'Approvals', to: ROUTES.MANAGER_APPROVALS, icon: CheckSquare },
    { label: 'My Leaves', to: ROUTES.MY_LEAVES, icon: CalendarDays },
    { label: 'Profile', to: ROUTES.PROFILE, icon: UserCircle },
  ],
  [ROLES.EMPLOYEE]: [
    { label: 'Dashboard', to: ROUTES.EMPLOYEE_DASHBOARD, icon: LayoutDashboard },
    { label: 'My Leaves', to: ROUTES.MY_LEAVES, icon: CalendarDays },
    { label: 'Profile', to: ROUTES.PROFILE, icon: UserCircle },
  ],
};
