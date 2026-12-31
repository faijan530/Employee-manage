import { Navigate, Outlet } from 'react-router-dom';
import Spinner from '@/components/common/Spinner';
import { getHomeRouteForRole } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';

function PublicRoute() {
  const { isAuthenticated, isInitializing, role } = useAuth();

  if (isInitializing) {
    return <Spinner size="large" label="Checking session..." />;
  }

  if (isAuthenticated) {
    return <Navigate to={getHomeRouteForRole(role)} replace />;
  }

  return <Outlet />;
}

export default PublicRoute;
