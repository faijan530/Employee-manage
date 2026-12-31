export const STATUS_CONFIG = {
  ACTIVE: { label: 'Active', variant: 'success' },
  INACTIVE: { label: 'Inactive', variant: 'neutral' },
  PENDING: { label: 'Pending', variant: 'warning' },
  APPROVED: { label: 'Approved', variant: 'success' },
  REJECTED: { label: 'Rejected', variant: 'danger' },
  CANCELLED: { label: 'Cancelled', variant: 'neutral' },
};

export function getStatusMeta(status) {
  const key = typeof status === 'string' ? status.trim().toUpperCase() : '';
  return STATUS_CONFIG[key] || { label: status || 'Unknown', variant: 'neutral' };
}
