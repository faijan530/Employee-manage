import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Spinner from '@/components/common/Spinner';
import { ROLES } from '@/constants/roles';
import { getHomeRouteForRole, ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import DashboardLayout from '@/layouts/DashboardLayout';
import LoginPage from '@/pages/auth/LoginPage';
import ProtectedRoute from '@/routes/ProtectedRoute';
import PublicRoute from '@/routes/PublicRoute';
import RoleBasedRoute from '@/routes/RoleBasedRoute';

const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'));
const EmployeeManagement = lazy(() => import('@/pages/admin/EmployeeManagement'));
const AddEmployeePage = lazy(() => import('@/pages/admin/AddEmployeePage'));
const EmployeeDetailsPage = lazy(() => import('@/pages/admin/EmployeeDetailsPage'));
const EditEmployeePage = lazy(() => import('@/pages/admin/EditEmployeePage'));
const DepartmentsPage = lazy(() => import('@/pages/admin/DepartmentsPage'));
const LeaveBalancesPage = lazy(() => import('@/pages/admin/LeaveBalancesPage'));

const ManagerDashboard = lazy(() => import('@/pages/manager/ManagerDashboard'));
const TeamPage = lazy(() => import('@/pages/manager/TeamPage'));
const PendingApprovalsPage = lazy(() => import('@/pages/manager/PendingApprovalsPage'));

const EmployeeDashboard = lazy(() => import('@/pages/employee/EmployeeDashboard'));
const ApplyLeavePage = lazy(() => import('@/pages/employee/ApplyLeavePage'));
const LeaveBalancePage = lazy(() => import('@/pages/employee/LeaveBalancePage'));
const LeaveHistoryPage = lazy(() => import('@/pages/employee/LeaveHistoryPage'));
const ProfilePage = lazy(() => import('@/pages/employee/ProfilePage'));

const ForbiddenPage = lazy(() => import('@/pages/errors/ForbiddenPage'));
const NotFoundPage = lazy(() => import('@/pages/errors/NotFoundPage'));

const ComponentPreview = import.meta.env.DEV
  ? lazy(() => import('@/pages/setup/ComponentPreview'))
  : null;

function RouteFallback() {
  return <Spinner size="large" label="Loading page..." />;
}

function RootRedirect() {
  const { isAuthenticated, role } = useAuth();
  return <Navigate to={isAuthenticated ? getHomeRouteForRole(role) : ROUTES.LOGIN} replace />;
}

function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path={ROUTES.ROOT} element={<RootRedirect />} />

        <Route element={<PublicRoute />}>
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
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

            <Route element={<RoleBasedRoute allowedRoles={[ROLES.MANAGER]} />}>
              <Route path={ROUTES.MANAGER_DASHBOARD} element={<ManagerDashboard />} />
              <Route path={ROUTES.MANAGER_TEAM} element={<TeamPage />} />
              <Route path={ROUTES.MANAGER_LEAVE_APPROVALS} element={<PendingApprovalsPage />} />
              <Route path={ROUTES.MANAGER_LEAVE_BALANCE} element={<LeaveBalancePage />} />
              <Route path={ROUTES.MANAGER_APPLY_LEAVE} element={<ApplyLeavePage />} />
              <Route path={ROUTES.MANAGER_LEAVE_HISTORY} element={<LeaveHistoryPage />} />
              <Route path={ROUTES.MANAGER_PROFILE} element={<ProfilePage />} />
            </Route>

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
          <Route path="/component-preview" element={<ComponentPreview />} />
        )}

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
