import { ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/common/Button';
import { getHomeRouteForRole, ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import '@/styles/pages/forbidden.css';

function ForbiddenPage() {
  const { isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  return (
    <main className="error-page">
      <section className="error-page__card">
        <div className="error-page__icon" aria-hidden="true">
          <ShieldAlert size={26} />
        </div>
        <span className="error-page__code">403</span>
        <h1 className="error-page__title">Access Denied</h1>
        <p className="error-page__description">
          You do not have permission to view this page with your current account role.
        </p>
        <div className="error-page__actions">
          {isAuthenticated ? (
            <Button variant="primary" onClick={() => navigate(getHomeRouteForRole(role), { replace: true })}>
              Go to Dashboard
            </Button>
          ) : (
            <Button variant="primary" onClick={() => navigate(ROUTES.LOGIN, { replace: true })}>
              Go to Login
            </Button>
          )}
        </div>
      </section>
    </main>
  );
}

export default ForbiddenPage;
