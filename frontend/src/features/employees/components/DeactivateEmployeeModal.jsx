import ConfirmDialog from '@/components/common/ConfirmDialog';

function DeactivateEmployeeModal({ isOpen, employee, loading = false, onClose, onConfirm }) {
  const name = employee ? `${employee.firstName} ${employee.lastName}` : 'this employee';

  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={() => employee && onConfirm(employee.id)}
      title="Deactivate Employee?"
      description={`${name} will no longer be able to access the application. Existing leave history is preserved.`}
      confirmLabel="Deactivate"
      cancelLabel="Cancel"
      variant="danger"
      loading={loading}
    />
  );
}

export default DeactivateEmployeeModal;
