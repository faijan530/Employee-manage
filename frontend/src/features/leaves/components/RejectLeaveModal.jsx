import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import Textarea from '@/components/forms/Textarea';
import { LEAVE_TYPE_LABELS } from '@/constants/leave';
import { formatDate } from '@/utils/dateUtils';
import { rejectLeaveSchema } from '@/validations/rejectLeaveSchema';
import '@/styles/pages/managerDashboard.css';

function RejectLeaveModal({ isOpen, leaveRequest, submitting = false, onClose, onConfirm }) {
  const [errorMessage, setErrorMessage] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(rejectLeaveSchema),
    defaultValues: { rejectionReason: '' },
  });

  useEffect(() => {
    if (isOpen) {
      reset({ rejectionReason: '' });
      setErrorMessage('');
    }
  }, [isOpen, reset]);

  const onSubmit = async (values) => {
    setErrorMessage('');
    try {
      await onConfirm(leaveRequest.id, values.rejectionReason);
    } catch (err) {
      setErrorMessage(err.friendlyMessage || 'Unable to reject leave request.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={submitting ? undefined : onClose}
      title="Reject Leave Request"
      size="small"
      closeOnBackdrop={!submitting}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="reject-leave-form"
            variant="danger"
            loading={submitting}
          >
            Reject Request
          </Button>
        </>
      }
    >
      <form
        id="reject-leave-form"
        onSubmit={handleSubmit(onSubmit)}
        className="reject-modal__body"
        noValidate
      >
        {leaveRequest && (
          <div className="reject-modal__summary">
            <strong>{leaveRequest.employeeName}</strong>
            <span>
              {LEAVE_TYPE_LABELS[leaveRequest.leaveType] || leaveRequest.leaveType} ·{' '}
              {formatDate(leaveRequest.startDate)} – {formatDate(leaveRequest.endDate)} ({leaveRequest.totalDays}d)
            </span>
          </div>
        )}

        {errorMessage && (
          <div className="reject-modal__error" role="alert">
            {errorMessage}
          </div>
        )}

        <Textarea
          label="Rejection Reason"
          required
          placeholder="Explain why this request is being rejected..."
          helperText="Required — max 500 characters."
          disabled={submitting}
          error={errors.rejectionReason?.message}
          {...register('rejectionReason')}
        />
      </form>
    </Modal>
  );
}

export default RejectLeaveModal;
