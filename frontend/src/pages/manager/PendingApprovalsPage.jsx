import { useState } from 'react';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import Pagination from '@/components/tables/Pagination';
import { EMPLOYEE_PAGE_SIZE_OPTIONS } from '@/constants/employeeConstants';
import PendingApprovalsTable from '@/features/leaves/components/PendingApprovalsTable';
import RejectLeaveModal from '@/features/leaves/components/RejectLeaveModal';
import { usePendingApprovals } from '@/features/leaves/hooks/usePendingApprovals';
import { approveLeave, rejectLeave } from '@/services/leaveRequestService';
import { notify } from '@/utils/notify';
import '@/styles/pages/managerDashboard.css';

function PendingApprovalsPage() {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const { data, loading, error, refetch } = usePendingApprovals({ page, size });

  const [approveTarget, setApproveTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);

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
      <PendingApprovalsTable
        requests={data.content}
        loading={loading}
        error={error}
        onRetry={refetch}
        onApprove={(row) => setApproveTarget(row)}
        onReject={(row) => setRejectTarget(row)}
        actionLoadingId={actionLoadingId}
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

export default PendingApprovalsPage;
