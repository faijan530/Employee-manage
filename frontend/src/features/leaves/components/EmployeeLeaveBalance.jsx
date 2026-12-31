import Card from '@/components/common/Card';
import EmptyState from '@/components/common/EmptyState';
import ErrorState from '@/components/common/ErrorState';
import Skeleton from '@/components/common/Skeleton';
import { LEAVE_TYPE_LABELS } from '@/constants/leave';

function EmployeeLeaveBalance({ balances, loading, error, onRetry, year }) {
  if (loading) {
    return (
      <div className="leave-balance-grid">
        <Skeleton variant="card" count={3} />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (balances.length === 0) {
    return (
      <EmptyState
        title={`No leave balances for ${year}`}
        description="Annual balances are created automatically when an employee is onboarded."
      />
    );
  }

  return (
    <div className="leave-balance-grid">
      {balances.map((item) => {
        const total = Number(item.totalDays) || 0;
        const used = Number(item.usedDays) || 0;
        const percent = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0;

        return (
          <Card
            key={item.id}
            title={LEAVE_TYPE_LABELS[item.leaveType] || item.leaveType}
            description={`Year ${item.leaveYear}`}
          >
            <dl className="leave-balance-stats">
              <div>
                <dt className="leave-balance-stats__label">Allocated</dt>
                <dd className="leave-balance-stats__value">{item.totalDays}</dd>
              </div>
              <div>
                <dt className="leave-balance-stats__label">Used</dt>
                <dd className="leave-balance-stats__value">{item.usedDays}</dd>
              </div>
              <div>
                <dt className="leave-balance-stats__label">Remaining</dt>
                <dd className="leave-balance-stats__value leave-balance-stats__value--accent">
                  {item.remainingDays}
                </dd>
              </div>
            </dl>
            <div className="leave-balance-progress">
              <div className="leave-balance-progress__label">
                <span>Usage</span>
                <span>{percent}%</span>
              </div>
              <progress
                className="leave-balance-progress__bar"
                value={used}
                max={total > 0 ? total : 1}
                aria-label={`${LEAVE_TYPE_LABELS[item.leaveType] || item.leaveType} usage: ${used} of ${total} days used`}
              />
            </div>
          </Card>
        );
      })}
    </div>
  );
}

export default EmployeeLeaveBalance;
