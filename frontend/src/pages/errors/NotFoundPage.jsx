import { FileQuestion } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/common/Button';
import { getHomeRouteForRole, ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import '@/styles/pages/notFound.css';

function NotFoundPage() {
  const { isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  return (
    <main className="notfound-page">
      <section className="notfound-page__card">
        <div className="notfound-page__icon" aria-hidden="true">
          <FileQuestion size={26} />
        </div>
        <span className="notfound-page__code">404</span>
        <h1 className="notfound-page__title">Page Not Found</h1>
        <p className="notfound-page__description">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="notfound-page__actions">
          <Button
            variant="primary"
            onClick={() =>
              navigate(isAuthenticated ? getHomeRouteForRole(role) : ROUTES.LOGIN, { replace: true })
            }
          >
            {isAuthenticated ? 'Return to Dashboard' : 'Go to Login'}
          </Button>
        </div>
      </section>
    </main>
  );
}

export default NotFoundPage;
