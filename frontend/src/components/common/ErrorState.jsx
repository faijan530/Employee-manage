import { AlertTriangle, RotateCw } from 'lucide-react';
import Button from '@/components/common/Button';
import '@/styles/components/errorState.css';

function ErrorState({
  title = 'Unable to load data',
  message = 'Something went wrong while fetching this information. Please try again.',
  onRetry = null,
  action = null,
  className = '',
}) {
  return (
    <div className={['elms-error-state', className].filter(Boolean).join(' ')} role="alert">
      <div className="elms-error-state__icon" aria-hidden="true">
        <AlertTriangle size={22} />
      </div>
      <h3 className="elms-error-state__title">{title}</h3>
      <p className="elms-error-state__message">{message}</p>
      {(onRetry || action) && (
        <div className="elms-error-state__actions">
          {onRetry && (
            <Button variant="outline" size="small" leftIcon={<RotateCw size={14} />} onClick={onRetry}>
              Retry
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );
}

export default ErrorState;
