import Card from '@/components/common/Card';
import StatusBadge from '@/components/common/StatusBadge';
import { ROLE_LABELS } from '@/constants/roles';
import { useAuth } from '@/hooks/useAuth';
import '@/styles/pages/tempDashboard.css';

function TemporaryDashboard({ heading }) {
  const { user, role } = useAuth();

  return (
    <section className="temp-dash">
      <div className="temp-dash__card">
        <Card
          title={heading}
          description={`Welcome, ${user?.fullName || user?.email || 'User'}`}
          actions={<StatusBadge status="ACTIVE" label={ROLE_LABELS[role] || role} />}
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
              Dashboard layout and navigation active. Analytics and modules will be added in Phase 5+.
            </p>
          </div>
        </Card>
      </div>
    </section>
  );
}

export default TemporaryDashboard;
