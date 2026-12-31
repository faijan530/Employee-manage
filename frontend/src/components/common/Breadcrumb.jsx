import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import '@/styles/components/breadcrumb.css';

function Breadcrumb({ items = [], className = '' }) {
  if (items.length === 0) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className={['elms-breadcrumb', className].filter(Boolean).join(' ')}
    >
      <ol className="elms-breadcrumb__list">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="elms-breadcrumb__item">
              {index > 0 && <ChevronRight size={13} aria-hidden="true" />}
              {!isLast && item.to ? (
                <Link to={item.to} className="elms-breadcrumb__link">
                  {item.label}
                </Link>
              ) : (
                <span
                  className={isLast ? 'elms-breadcrumb__current' : ''}
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default Breadcrumb;
