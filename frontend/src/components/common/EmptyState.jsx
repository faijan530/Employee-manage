import { Inbox } from 'lucide-react';
import '@/styles/components/emptyState.css';

function EmptyState({
  icon = null,
  title = 'No records found',
  description = '',
  action = null,
  className = '',
}) {
  return (
    <div className={['elms-empty-state', className].filter(Boolean).join(' ')}>
      <div className="elms-empty-state__icon" aria-hidden="true">
        {icon || <Inbox size={22} />}
      </div>
      <h3 className="elms-empty-state__title">{title}</h3>
      {description && <p className="elms-empty-state__description">{description}</p>}
      {action && <div className="elms-empty-state__action">{action}</div>}
    </div>
  );
}

export default EmptyState;
