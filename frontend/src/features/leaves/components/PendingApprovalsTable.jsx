import { Check, X } from 'lucide-react';
import Button from '@/components/common/Button';
import StatusBadge from '@/components/common/StatusBadge';
import DataTable from '@/components/tables/DataTable';
import { LEAVE_TYPE_LABELS } from '@/constants/leave';
import { formatDate } from '@/utils/dateUtils';
import '@/styles/pages/managerDashboard.css';

function PendingApprovalsTable({
  requests,
  loading,
  error,
  onRetry,
  onApprove,
  onReject,
  actionLoadingId = null,
}) {
  const columns = [
    { key: 'employeeCode', header: 'Code' },
    { key: 'employeeName', header: 'Employee' },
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
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="approval-actions">
          <Button
            variant="success"
            size="small"
            leftIcon={<Check size={14} />}
            loading={actionLoadingId === row.id}
            disabled={actionLoadingId !== null}
            onClick={() => onApprove(row)}
          >
            Approve
          </Button>
          <Button
            variant="danger"
            size="small"
            leftIcon={<X size={14} />}
            disabled={actionLoadingId !== null}
            onClick={() => onReject(row)}
          >
            Reject
          </Button>
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={requests}
      loading={loading}
      error={error}
      onRetry={onRetry}
      emptyTitle="No pending leave requests"
      emptyDescription="Direct reports' pending leave requests will appear here for review."
    />
  );
}

export default PendingApprovalsTable;
