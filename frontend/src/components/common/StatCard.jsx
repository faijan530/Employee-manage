import Skeleton from '@/components/common/Skeleton';
import '@/styles/components/statCard.css';

function StatCard({
  title,
  value,
  icon = null,
  subtitle = '',
  trend = null,
  variant = 'primary',
  loading = false,
  className = '',
}) {
  if (loading) {
    return (
      <div className={['elms-stat-card', className].filter(Boolean).join(' ')}>
        <Skeleton variant="card" />
      </div>
    );
  }

  return (
    <article className={['elms-stat-card', className].filter(Boolean).join(' ')}>
      <div className="elms-stat-card__content">
        <span className="elms-stat-card__title">{title}</span>
        <span className="elms-stat-card__value">{value}</span>
        {subtitle && <span className="elms-stat-card__subtitle">{subtitle}</span>}
        {trend && (
          <span
            className={[
              'elms-stat-card__trend',
              trend.direction === 'down' ? 'elms-stat-card__trend--down' : 'elms-stat-card__trend--up',
            ].join(' ')}
          >
            {trend.label}
          </span>
        )}
      </div>
      {icon && (
        <div
          className={['elms-stat-card__icon', `elms-stat-card__icon--${variant}`].join(' ')}
          aria-hidden="true"
        >
          {icon}
        </div>
      )}
    </article>
  );
}

export default StatCard;
