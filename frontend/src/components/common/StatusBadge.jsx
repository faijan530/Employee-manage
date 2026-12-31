import { getStatusMeta } from '@/constants/statusConstants';
import '@/styles/components/statusBadge.css';

function StatusBadge({ status, label, className = '' }) {
  const meta = getStatusMeta(status);
  const classes = [
    'elms-status-badge',
    `elms-status-badge--${meta.variant}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes}>
      <span className="elms-status-badge__dot" aria-hidden="true" />
      <span>{label || meta.label}</span>
    </span>
  );
}

export default StatusBadge;
