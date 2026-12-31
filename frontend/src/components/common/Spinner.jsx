import { Loader2 } from 'lucide-react';
import '@/styles/components/spinner.css';

function Spinner({ size = 'medium', label = 'Loading...', showLabel = false, className = '' }) {
  const classes = ['elms-spinner', `elms-spinner--${size}`, className].filter(Boolean).join(' ');

  return (
    <span className={classes} role="status" aria-live="polite">
      <Loader2 className="elms-spinner__icon" aria-hidden="true" />
      <span className={showLabel ? 'elms-spinner__label' : 'sr-only'}>{label}</span>
    </span>
  );
}

export default Spinner;
