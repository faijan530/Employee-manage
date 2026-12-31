import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import Select from '@/components/forms/Select';
import { fetchEligibleManagers } from '@/services/employeeService';
import { managerAssignmentSchema } from '@/validations/managerAssignmentSchema';
import '@/styles/components/assignManagerModal.css';

function AssignManagerModal({ isOpen, employee, onClose, onAssign, submitting = false }) {
  const [managers, setManagers] = useState([]);
  const [loadingManagers, setLoadingManagers] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(managerAssignmentSchema),
    defaultValues: { managerId: '' },
  });

  useEffect(() => {
    if (!isOpen || !employee) return undefined;
    const controller = new AbortController();
    setErrorMessage('');
    reset({ managerId: employee.managerId ? String(employee.managerId) : '' });

    async function load() {
      setLoadingManagers(true);
      try {
        const list = await fetchEligibleManagers(employee.id, controller.signal);
        setManagers(list);
      } catch (err) {
        if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
          setErrorMessage(err.friendlyMessage || 'Unable to load eligible managers.');
        }
      } finally {
        setLoadingManagers(false);
      }
    }

    load();
    return () => controller.abort();
  }, [isOpen, employee, reset]);

  const options = managers.map((m) => ({
    value: String(m.id),
    label: `${m.firstName} ${m.lastName} (${m.employeeCode})`,
  }));

  const onSubmit = async (values) => {
    setErrorMessage('');
    try {
      await onAssign(employee.id, values.managerId);
    } catch (err) {
      setErrorMessage(err.friendlyMessage || 'Unable to assign manager.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={submitting ? undefined : onClose}
      title="Assign Reporting Manager"
      size="small"
      closeOnBackdrop={!submitting}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="assign-manager-form"
            variant="primary"
            loading={submitting}
            disabled={loadingManagers || options.length === 0}
          >
            Save Manager
          </Button>
        </>
      }
    >
      <form
        id="assign-manager-form"
        onSubmit={handleSubmit(onSubmit)}
        className="assign-manager-modal__body"
        noValidate
      >
        <div className="assign-manager-modal__summary">
          <div className="assign-manager-modal__row">
            <span className="assign-manager-modal__label">Employee</span>
            <span className="assign-manager-modal__value">
              {employee ? `${employee.firstName} ${employee.lastName}` : '—'}
            </span>
          </div>
          <div className="assign-manager-modal__row">
            <span className="assign-manager-modal__label">Current Manager</span>
            <span className="assign-manager-modal__value">{employee?.managerName || 'None'}</span>
          </div>
        </div>

        {errorMessage && (
          <div className="assign-manager-modal__error" role="alert">
            {errorMessage}
          </div>
        )}

        <Select
          label="New Reporting Manager"
          required
          placeholder={loadingManagers ? 'Loading managers...' : 'Select a manager'}
          options={options}
          disabled={loadingManagers || submitting}
          error={errors.managerId?.message}
          {...register('managerId')}
        />
      </form>
    </Modal>
  );
}

export default AssignManagerModal;
