import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import '@/styles/components/confirmDialog.css';

function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm action',
  description = 'Are you sure you want to continue?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
}) {
  const handleClose = () => {
    if (!loading) {
      onClose?.();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={title}
      size="small"
      closeOnBackdrop={!loading}
      footer={
        <>
          <Button variant="outline" onClick={handleClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={variant} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="elms-confirm-message">{description}</p>
    </Modal>
  );
}

export default ConfirmDialog;
