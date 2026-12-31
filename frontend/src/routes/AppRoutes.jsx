import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Spinner from '@/components/common/Spinner';
import { ROLES } from '@/constants/roles';
import { getHomeRouteForRole, ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import DashboardLayout from '@/layouts/DashboardLayout';
import AddEmployeePage from '@/pages/admin/AddEmployeePage';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import DepartmentsPage from '@/pages/admin/DepartmentsPage';
import EditEmployeePage from '@/pages/admin/EditEmployeePage';
import EmployeeDetailsPage from '@/pages/admin/EmployeeDetailsPage';
import EmployeeManagement from '@/pages/admin/EmployeeManagement';
import LeaveBalancesPage from '@/pages/admin/LeaveBalancesPage';
import LoginPage from '@/pages/auth/LoginPage';
import ApplyLeavePage from '@/pages/employee/ApplyLeavePage';
import EmployeeDashboard from '@/pages/employee/EmployeeDashboard';
import LeaveBalancePage from '@/pages/employee/LeaveBalancePage';
import LeaveHistoryPage from '@/pages/employee/LeaveHistoryPage';
import ProfilePage from '@/pages/employee/ProfilePage';
import ForbiddenPage from '@/pages/errors/ForbiddenPage';
import NotFoundPage from '@/pages/errors/NotFoundPage';
import ManagerDashboard from '@/pages/manager/ManagerDashboard';
import PendingApprovalsPage from '@/pages/manager/PendingApprovalsPage';
import TeamPage from '@/pages/manager/TeamPage';
import ProtectedRoute from '@/routes/ProtectedRoute';
import PublicRoute from '@/routes/PublicRoute';
import RoleBasedRoute from '@/routes/RoleBasedRoute';

const ComponentPreview = import.meta.env.DEV
  ? lazy(() => import('@/pages/setup/ComponentPreview'))
  : null;

function RootRedirect() {
  const { isAuthenticated, role } = useAuth();
  return <Navigate to={isAuthenticated ? getHomeRouteForRole(role) : ROUTES.LOGIN} replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.ROOT} element={<RootRedirect />} />

      <Route element={<PublicRoute />}>
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          {/* Admin routes */}
          <Route element={<RoleBasedRoute allowedRoles={[ROLES.ADMIN]} />}>
            <Route path={ROUTES.ADMIN_DASHBOARD} element={<AdminDashboard />} />
            <Route path={ROUTES.ADMIN_EMPLOYEES} element={<EmployeeManagement />} />
            <Route path={ROUTES.ADMIN_EMPLOYEE_NEW} element={<AddEmployeePage />} />
            <Route path={ROUTES.ADMIN_EMPLOYEE_DETAIL} element={<EmployeeDetailsPage />} />
            <Route path={ROUTES.ADMIN_EMPLOYEE_EDIT} element={<EditEmployeePage />} />
            <Route path={ROUTES.ADMIN_DEPARTMENTS} element={<DepartmentsPage />} />
            <Route path={ROUTES.ADMIN_LEAVE_APPROVALS} element={<PendingApprovalsPage />} />
            <Route path={ROUTES.ADMIN_LEAVE_BALANCES} element={<LeaveBalancesPage />} />
            <Route path={ROUTES.ADMIN_PROFILE} element={<ProfilePage />} />
          </Route>

          {/* Manager routes */}
          <Route element={<RoleBasedRoute allowedRoles={[ROLES.MANAGER]} />}>
            <Route path={ROUTES.MANAGER_DASHBOARD} element={<ManagerDashboard />} />
            <Route path={ROUTES.MANAGER_TEAM} element={<TeamPage />} />
            <Route path={ROUTES.MANAGER_LEAVE_APPROVALS} element={<PendingApprovalsPage />} />
            <Route path={ROUTES.MANAGER_LEAVE_BALANCE} element={<LeaveBalancePage />} />
            <Route path={ROUTES.MANAGER_APPLY_LEAVE} element={<ApplyLeavePage />} />
            <Route path={ROUTES.MANAGER_LEAVE_HISTORY} element={<LeaveHistoryPage />} />
            <Route path={ROUTES.MANAGER_PROFILE} element={<ProfilePage />} />
          </Route>

          {/* Employee routes */}
          <Route element={<RoleBasedRoute allowedRoles={[ROLES.EMPLOYEE]} />}>
            <Route path={ROUTES.EMPLOYEE_DASHBOARD} element={<EmployeeDashboard />} />
            <Route path={ROUTES.EMPLOYEE_PROFILE} element={<ProfilePage />} />
            <Route path={ROUTES.EMPLOYEE_APPLY_LEAVE} element={<ApplyLeavePage />} />
            <Route path={ROUTES.EMPLOYEE_LEAVE_BALANCE} element={<LeaveBalancePage />} />
            <Route path={ROUTES.EMPLOYEE_LEAVE_HISTORY} element={<LeaveHistoryPage />} />
          </Route>
        </Route>
      </Route>

      <Route path={ROUTES.FORBIDDEN} element={<ForbiddenPage />} />

      {import.meta.env.DEV && ComponentPreview && (
        <Route
          path="/component-preview"
          element={
            <Suspense fallback={<Spinner size="large" />}>
              <ComponentPreview />
            </Suspense>
          }
        />
      )}

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
