import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import Input from '@/components/forms/Input';
import Select from '@/components/forms/Select';
import Textarea from '@/components/forms/Textarea';
import { LEAVE_TYPE_OPTIONS, LEAVE_TYPES } from '@/constants/leave';
import { ROLES } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';
import { useMyLeaveBalances } from '@/features/leaves/hooks/useMyLeaveBalances';
import { useAuth } from '@/hooks/useAuth';
import { createLeave } from '@/services/leaveRequestService';
import { calculateInclusiveDays, getTodayIso } from '@/utils/dateUtils';
import { applyServerValidationErrors } from '@/utils/errorUtils';
import { notify } from '@/utils/notify';
import { createLeaveSchema } from '@/validations/leaveSchema';
import '@/styles/pages/employeeDashboard.css';

function ApplyLeavePage() {
  const { role } = useAuth();
  const navigate = useNavigate();
  const { balances } = useMyLeaveBalances(new Date().getFullYear());
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const idempotencyKeyRef = useRef(crypto.randomUUID());

  const historyRoute =
    role === ROLES.MANAGER ? ROUTES.MANAGER_LEAVE_HISTORY : ROUTES.EMPLOYEE_LEAVE_HISTORY;

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createLeaveSchema),
    defaultValues: {
      leaveType: LEAVE_TYPES.CASUAL,
      startDate: getTodayIso(),
      endDate: getTodayIso(),
      reason: '',
    },
  });

  const selectedType = watch('leaveType');
  const startDate = watch('startDate');
  const endDate = watch('endDate');
  const requestedDays = calculateInclusiveDays(startDate, endDate);
  const availableDays = balances.find((b) => b.leaveType === selectedType)?.remainingDays;

  const onSubmit = async (values) => {
    setFormError('');
    setSubmitting(true);
    try {
      await createLeave(
        {
          leaveType: values.leaveType,
          startDate: values.startDate,
          endDate: values.endDate,
          reason: values.reason.trim(),
        },
        idempotencyKeyRef.current
      );
      idempotencyKeyRef.current = crypto.randomUUID();
      notify.success('Leave request submitted successfully');
      navigate(historyRoute, { replace: true });
    } catch (error) {
      if (error?.response?.status === 400 && applyServerValidationErrors(error, setError)) {
        return;
      }
      setFormError(error.friendlyMessage || 'Unable to submit leave request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="apply-leave">
      <Card
        title="Submit Leave Request"
        description="Requests are submitted as PENDING and balances are deducted only upon manager approval."
      >
        <form onSubmit={handleSubmit(onSubmit)} className="apply-leave__form" noValidate>
          {formError && (
            <div className="apply-leave__error" role="alert">
              {formError}
            </div>
          )}

          <Select
            label="Leave Type"
            required
            options={LEAVE_TYPE_OPTIONS}
            error={errors.leaveType?.message}
            {...register('leaveType')}
          />

          <div className="apply-leave__dates">
            <Input
              label="Start Date"
              type="date"
              required
              min={getTodayIso()}
              error={errors.startDate?.message}
              {...register('startDate')}
            />
            <Input
              label="End Date"
              type="date"
              required
              min={startDate || getTodayIso()}
              error={errors.endDate?.message}
              {...register('endDate')}
            />
          </div>

          <div className="apply-leave__summary">
            <span>
              Requested duration: <strong>{requestedDays} day{requestedDays === 1 ? '' : 's'}</strong>
            </span>
            {availableDays !== undefined && (
              <span>
                Available balance: <strong>{availableDays} day{availableDays === 1 ? '' : 's'}</strong>
              </span>
            )}
          </div>

          <Textarea
            label="Reason"
            required
            placeholder="Briefly explain the reason for your leave..."
            helperText="Max 500 characters."
            error={errors.reason?.message}
            {...register('reason')}
          />

          <div className="apply-leave__actions">
            <Button
              variant="outline"
              onClick={() => navigate(historyRoute)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              Submit Request
            </Button>
          </div>
        </form>
      </Card>
    </section>
  );
}

export default ApplyLeavePage;
