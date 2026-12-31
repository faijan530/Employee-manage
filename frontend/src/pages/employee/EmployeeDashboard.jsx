import { CalendarDays, CalendarPlus, Clock, Wallet } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import StatCard from '@/components/common/StatCard';
import StatusBadge from '@/components/common/StatusBadge';
import DataTable from '@/components/tables/DataTable';
import { LEAVE_STATUSES, LEAVE_TYPE_LABELS } from '@/constants/leave';
import { ROUTES } from '@/constants/routes';
import { fetchMyLeaveBalances } from '@/services/leaveBalanceService';
import { fetchMyLeaves } from '@/services/leaveRequestService';
import { formatDate } from '@/utils/dateUtils';
import { extractErrorMessage } from '@/utils/errorUtils';
import '@/styles/pages/employeeDashboard.css';

function EmployeeDashboard() {
  const navigate = useNavigate();
  const [balances, setBalances] = useState([]);
  const [recentLeaves, setRecentLeaves] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => setReloadKey((prev) => prev + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const [balanceRes, recentRes, pendingRes] = await Promise.all([
          fetchMyLeaveBalances(undefined, controller.signal),
          fetchMyLeaves({ page: 0, size: 5 }, controller.signal),
          fetchMyLeaves({ page: 0, size: 1, status: LEAVE_STATUSES.PENDING }, controller.signal),
        ]);
        if (!ignore) {
          setBalances(balanceRes);
          setRecentLeaves(recentRes?.content || []);
          setPendingCount(pendingRes?.totalElements ?? 0);
        }
      } catch (err) {
        if (!ignore && err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
          setError(err.friendlyMessage || extractErrorMessage(err, 'Unable to load dashboard data.'));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [reloadKey]);

  const getRemaining = (type) => balances.find((b) => b.leaveType === type)?.remainingDays ?? 0;

  const columns = [
    {
      key: 'leaveType',
      header: 'Type',
      render: (row) => LEAVE_TYPE_LABELS[row.leaveType] || row.leaveType,
    },
    {
      key: 'dates',
      header: 'Dates',
      render: (row) => `${formatDate(row.startDate)} – ${formatDate(row.endDate)}`,
    },
    { key: 'totalDays', header: 'Days' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div className="employee-dashboard">
      <section className="employee-stats" aria-label="Leave summary">
        <StatCard
          title="Casual Remaining"
          value={getRemaining('CASUAL')}
          icon={<Wallet size={20} />}
          variant="primary"
          loading={loading}
        />
        <StatCard
          title="Sick Remaining"
          value={getRemaining('SICK')}
          icon={<Wallet size={20} />}
          variant="success"
          loading={loading}
        />
        <StatCard
          title="Earned Remaining"
          value={getRemaining('EARNED')}
          icon={<CalendarDays size={20} />}
          variant="neutral"
          loading={loading}
        />
        <StatCard
          title="Pending Requests"
          value={pendingCount}
          icon={<Clock size={20} />}
          variant="warning"
          loading={loading}
        />
      </section>

      <Card title="Quick Actions">
        <div className="employee-dashboard__actions">
          <Button
            variant="primary"
            leftIcon={<CalendarPlus size={16} />}
            onClick={() => navigate(ROUTES.EMPLOYEE_APPLY_LEAVE)}
          >
            Apply Leave
          </Button>
          <Button
            variant="outline"
            leftIcon={<Wallet size={16} />}
            onClick={() => navigate(ROUTES.EMPLOYEE_LEAVE_BALANCE)}
          >
            Leave Balance
          </Button>
          <Button
            variant="outline"
            leftIcon={<CalendarDays size={16} />}
            onClick={() => navigate(ROUTES.EMPLOYEE_LEAVE_HISTORY)}
          >
            Leave History
          </Button>
        </div>
      </Card>

      <Card
        title="Recent Leave Requests"
        actions={
          <Button
            variant="outline"
            size="small"
            onClick={() => navigate(ROUTES.EMPLOYEE_LEAVE_HISTORY)}
          >
            View All
          </Button>
        }
      >
        <DataTable
          columns={columns}
          rows={recentLeaves}
          loading={loading}
          error={error}
          onRetry={refetch}
          emptyTitle="No leave requests yet"
          emptyDescription="Submit your first leave request to track its status here."
        />
      </Card>
    </div>
  );
}

export default EmployeeDashboard;
