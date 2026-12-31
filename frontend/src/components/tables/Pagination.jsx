import { ChevronLeft, ChevronRight } from 'lucide-react';
import '@/styles/components/pagination.css';

function buildPageNumbers(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i);
  }
  const start = Math.max(0, Math.min(currentPage - 2, totalPages - 5));
  return Array.from({ length: 5 }, (_, i) => start + i);
}

function Pagination({
  page = 0,
  size = 20,
  totalElements = 0,
  totalPages = 0,
  onPageChange,
  onSizeChange = null,
  pageSizeOptions = [10, 20, 50],
  className = '',
}) {
  if (totalElements === 0) return null;

  const displayPage = page + 1;
  const from = page * size + 1;
  const to = Math.min((page + 1) * size, totalElements);
  const pageNumbers = buildPageNumbers(page, totalPages);

  return (
    <nav
      aria-label="Pagination"
      className={['elms-pagination', className].filter(Boolean).join(' ')}
    >
      <div className="elms-pagination__info">
        <span>
          Showing <strong>{from}</strong>–<strong>{to}</strong> of <strong>{totalElements}</strong>
        </span>
        {onSizeChange && (
          <label className="elms-pagination__size">
            <span>Rows:</span>
            <select
              value={size}
              onChange={(event) => onSizeChange(Number(event.target.value))}
              className="elms-pagination__select"
              aria-label="Rows per page"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="elms-pagination__controls">
        <button
          type="button"
          className="elms-pagination__btn"
          disabled={page <= 0}
          onClick={() => onPageChange?.(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={14} aria-hidden="true" />
        </button>

        {pageNumbers.map((pageIndex) => (
          <button
            key={pageIndex}
            type="button"
            onClick={() => onPageChange?.(pageIndex)}
            aria-current={pageIndex === page ? 'page' : undefined}
            className={[
              'elms-pagination__btn',
              pageIndex === page ? 'elms-pagination__btn--active' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {pageIndex + 1}
          </button>
        ))}

        <button
          type="button"
          className="elms-pagination__btn"
          disabled={displayPage >= totalPages}
          onClick={() => onPageChange?.(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}

export default Pagination;
