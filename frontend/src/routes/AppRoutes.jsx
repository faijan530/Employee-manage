import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Spinner from '@/components/common/Spinner';
import { ROLES } from '@/constants/roles';
import { getHomeRouteForRole, ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import LoginPage from '@/pages/auth/LoginPage';
import EmployeeDashboard from '@/pages/employee/EmployeeDashboard';
import ForbiddenPage from '@/pages/errors/ForbiddenPage';
import NotFoundPage from '@/pages/errors/NotFoundPage';
import ManagerDashboard from '@/pages/manager/ManagerDashboard';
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
        <Route element={<RoleBasedRoute allowedRoles={[ROLES.ADMIN]} />}>
          <Route path={ROUTES.ADMIN_DASHBOARD} element={<AdminDashboard />} />
        </Route>

        <Route element={<RoleBasedRoute allowedRoles={[ROLES.MANAGER]} />}>
          <Route path={ROUTES.MANAGER_DASHBOARD} element={<ManagerDashboard />} />
        </Route>

        <Route element={<RoleBasedRoute allowedRoles={[ROLES.EMPLOYEE]} />}>
          <Route path={ROUTES.EMPLOYEE_DASHBOARD} element={<EmployeeDashboard />} />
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
