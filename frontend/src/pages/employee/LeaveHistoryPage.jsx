import { CalendarPlus, XCircle } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/common/Button';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import StatusBadge from '@/components/common/StatusBadge';
import Select from '@/components/forms/Select';
import DataTable from '@/components/tables/DataTable';
import Pagination from '@/components/tables/Pagination';
import { EMPLOYEE_PAGE_SIZE_OPTIONS } from '@/constants/employeeConstants';
import { LEAVE_STATUS_OPTIONS, LEAVE_STATUSES, LEAVE_TYPE_LABELS } from '@/constants/leave';
import { ROLES } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';
import { useMyLeaves } from '@/features/leaves/hooks/useMyLeaves';
import { useAuth } from '@/hooks/useAuth';
import { cancelLeave } from '@/services/leaveRequestService';
import { formatDate } from '@/utils/dateUtils';
import { notify } from '@/utils/notify';
import '@/styles/pages/employeeDashboard.css';

function LeaveHistoryPage() {
  const { role } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const applyRoute =
    role === ROLES.MANAGER ? ROUTES.MANAGER_APPLY_LEAVE : ROUTES.EMPLOYEE_APPLY_LEAVE;

  const { data, loading, error, refetch } = useMyLeaves({ page, size, status });

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await cancelLeave(cancelTarget.id);
      notify.success('Leave request cancelled');
      setCancelTarget(null);
      refetch();
    } catch (err) {
      notify.error(err.friendlyMessage || 'Unable to cancel leave request');
    } finally {
      setCancelling(false);
    }
  };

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
    { key: 'reason', header: 'Reason' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'rejectionReason',
      header: 'Review Note',
      render: (row) => row.rejectionReason || (row.reviewedByName ? `Reviewed by ${row.reviewedByName}` : '—'),
    },
    {
      key: 'actions',
      header: 'Action',
      render: (row) =>
        row.status === LEAVE_STATUSES.PENDING ? (
          <Button
            variant="danger"
            size="small"
            leftIcon={<XCircle size={14} />}
            onClick={() => setCancelTarget(row)}
          >
            Cancel
          </Button>
        ) : (
          '—'
        ),
    },
  ];

  return (
    <div className="leave-history">
      <div className="leave-history__toolbar">
        <div className="leave-history__filter">
          <Select
            aria-label="Filter by status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(0);
            }}
            options={LEAVE_STATUS_OPTIONS}
          />
        </div>
        <Button
          variant="primary"
          leftIcon={<CalendarPlus size={16} />}
          onClick={() => navigate(applyRoute)}
        >
          Apply Leave
        </Button>
      </div>

      <DataTable
        columns={columns}
        rows={data.content}
        loading={loading}
        error={error}
        onRetry={refetch}
        emptyTitle="No leave requests found"
        emptyDescription="Submitted leave requests and their statuses will appear here."
        emptyAction={
          <Button variant="primary" size="small" onClick={() => navigate(applyRoute)}>
            Apply Leave
          </Button>
        }
      />

      <Pagination
        page={data.page}
        size={data.size}
        totalElements={data.totalElements}
        totalPages={data.totalPages}
        onPageChange={setPage}
        onSizeChange={(nextSize) => {
          setSize(nextSize);
          setPage(0);
        }}
        pageSizeOptions={EMPLOYEE_PAGE_SIZE_OPTIONS}
      />

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        title="Cancel Leave Request?"
        description="This pending request will be marked as cancelled. No leave balance will be deducted."
        confirmLabel="Cancel Request"
        cancelLabel="Keep"
        variant="danger"
        loading={cancelling}
      />
    </div>
  );
}

export default LeaveHistoryPage;
