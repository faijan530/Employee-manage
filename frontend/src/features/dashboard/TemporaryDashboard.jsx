import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import StatusBadge from '@/components/common/StatusBadge';
import { ROLE_LABELS } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import '@/styles/pages/tempDashboard.css';

function TemporaryDashboard({ heading }) {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <main className="temp-dash">
      <div className="temp-dash__card">
        <Card
          title={heading}
          description={`Welcome, ${user?.fullName || user?.email || 'User'}`}
          actions={<StatusBadge status="ACTIVE" label={ROLE_LABELS[role] || role} />}
          footer={
            <Button
              variant="outline"
              leftIcon={<LogOut size={16} />}
              onClick={handleLogout}
              fullWidth
            >
              Sign Out
            </Button>
          }
        >
          <div className="temp-dash__body">
            <div className="temp-dash__meta">
              <span className="temp-dash__label">Name</span>
              <span className="temp-dash__value">{user?.fullName || '—'}</span>
            </div>
            <div className="temp-dash__meta">
              <span className="temp-dash__label">Email</span>
              <span className="temp-dash__value">{user?.email || '—'}</span>
            </div>
            <div className="temp-dash__meta">
              <span className="temp-dash__label">Role</span>
              <span className="temp-dash__value">{role || '—'}</span>
            </div>
            <p className="temp-dash__note">
              Temporary dashboard for Phase 3 authentication verification.
            </p>
          </div>
        </Card>
      </div>
    </main>
  );
}

export default TemporaryDashboard;
