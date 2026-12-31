import { CalendarDays, CheckSquare, Users, Wallet } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import StatCard from '@/components/common/StatCard';
import { ROUTES } from '@/constants/routes';
import PendingApprovalsTable from '@/features/leaves/components/PendingApprovalsTable';
import RejectLeaveModal from '@/features/leaves/components/RejectLeaveModal';
import { fetchMyLeaveBalances } from '@/services/leaveBalanceService';
import {
  approveLeave,
  fetchPendingTeamLeaves,
  fetchTeamEmployees,
  rejectLeave,
} from '@/services/leaveRequestService';
import { extractErrorMessage } from '@/utils/errorUtils';
import { notify } from '@/utils/notify';
import '@/styles/pages/managerDashboard.css';

function ManagerDashboard() {
  const navigate = useNavigate();
  const [teamCount, setTeamCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [remainingTotal, setRemainingTotal] = useState(0);
  const [pendingList, setPendingList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [approveTarget, setApproveTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const refetch = useCallback(() => setReloadKey((prev) => prev + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const [teamRes, pendingRes, balances] = await Promise.all([
          fetchTeamEmployees({ page: 0, size: 1 }, controller.signal),
          fetchPendingTeamLeaves({ page: 0, size: 5 }, controller.signal),
          fetchMyLeaveBalances(undefined, controller.signal),
        ]);
        if (!ignore) {
          setTeamCount(teamRes?.totalElements ?? 0);
          setPendingCount(pendingRes?.totalElements ?? 0);
          setPendingList(pendingRes?.content || []);
          setRemainingTotal(balances.reduce((sum, item) => sum + (item.remainingDays || 0), 0));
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

  const handleConfirmApprove = async () => {
    if (!approveTarget) return;
    setActionLoadingId(approveTarget.id);
    try {
      await approveLeave(approveTarget.id);
      notify.success('Leave request approved');
      setApproveTarget(null);
      refetch();
    } catch (err) {
      notify.error(err.friendlyMessage || 'Unable to approve leave request');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleConfirmReject = async (id, reason) => {
    setActionLoadingId(id);
    try {
      await rejectLeave(id, reason);
      notify.success('Leave request rejected');
      setRejectTarget(null);
      refetch();
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="manager-dashboard">
      <section className="manager-stats" aria-label="Manager summary">
        <StatCard
          title="Direct Reports"
          value={teamCount}
          icon={<Users size={20} />}
          variant="primary"
          loading={loading}
        />
        <StatCard
          title="Pending Approvals"
          value={pendingCount}
          icon={<CheckSquare size={20} />}
          variant="warning"
          loading={loading}
        />
        <StatCard
          title="My Remaining Days"
          value={remainingTotal}
          icon={<Wallet size={20} />}
          variant="success"
          loading={loading}
        />
      </section>

      <Card title="Quick Actions">
        <div className="manager-dashboard__actions">
          <Button
            variant="primary"
            leftIcon={<CheckSquare size={16} />}
            onClick={() => navigate(ROUTES.MANAGER_LEAVE_APPROVALS)}
          >
            Review Approvals
          </Button>
          <Button
            variant="outline"
            leftIcon={<Users size={16} />}
            onClick={() => navigate(ROUTES.MANAGER_TEAM)}
          >
            My Team
          </Button>
          <Button
            variant="outline"
            leftIcon={<CalendarDays size={16} />}
            onClick={() => navigate(ROUTES.MANAGER_APPLY_LEAVE)}
          >
            Apply Leave
          </Button>
        </div>
      </Card>

      <Card
        title="Pending Team Leave Requests"
        description="Approve or reject requests from your direct reports"
        actions={
          <Button
            variant="outline"
            size="small"
            onClick={() => navigate(ROUTES.MANAGER_LEAVE_APPROVALS)}
          >
            View All
          </Button>
        }
      >
        <PendingApprovalsTable
          requests={pendingList}
          loading={loading}
          error={error}
          onRetry={refetch}
          onApprove={(row) => setApproveTarget(row)}
          onReject={(row) => setRejectTarget(row)}
          actionLoadingId={actionLoadingId}
        />
      </Card>

      <ConfirmDialog
        isOpen={Boolean(approveTarget)}
        onClose={() => setApproveTarget(null)}
        onConfirm={handleConfirmApprove}
        title="Approve Leave Request?"
        description={
          approveTarget
            ? `Approve ${approveTarget.totalDays} day(s) for ${approveTarget.employeeName}? Leave balance will be deducted immediately.`
            : ''
        }
        confirmLabel="Approve"
        variant="success"
        loading={actionLoadingId !== null}
      />

      <RejectLeaveModal
        isOpen={Boolean(rejectTarget)}
        leaveRequest={rejectTarget}
        submitting={actionLoadingId !== null}
        onClose={() => setRejectTarget(null)}
        onConfirm={handleConfirmReject}
      />
    </div>
  );
}

export default ManagerDashboard;
