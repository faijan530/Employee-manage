import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import EmptyState from '@/components/common/EmptyState';
import ErrorState from '@/components/common/ErrorState';
import Skeleton from '@/components/common/Skeleton';
import '@/styles/components/dataTable.css';

function DataTable({
  columns = [],
  rows = [],
  rowKey = 'id',
  sortBy = '',
  sortDir = 'asc',
  onSort = null,
  onRowClick = null,
  loading = false,
  error = '',
  onRetry = null,
  emptyTitle = 'No records found',
  emptyDescription = 'There is nothing to display here yet.',
  emptyAction = null,
  className = '',
}) {
  if (loading) {
    return (
      <div className={['elms-table-container', className].filter(Boolean).join(' ')}>
        <div className="elms-table__skeleton">
          <Skeleton variant="table" count={5} />
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} className={className} />;
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
        className={className}
      />
    );
  }

  const getRowId = (row, index) => (typeof rowKey === 'function' ? rowKey(row) : row[rowKey] ?? index);

  const renderSortIcon = (key) => {
    if (sortBy !== key) return <ArrowUpDown size={14} aria-hidden="true" />;
    return sortDir === 'desc' ? (
      <ArrowDown size={14} aria-hidden="true" />
    ) : (
      <ArrowUp size={14} aria-hidden="true" />
    );
  };

  return (
    <div className={['elms-table-container', className].filter(Boolean).join(' ')}>
      <table className="elms-table">
        <thead className="elms-table__head">
          <tr>
            {columns.map((col) => {
              const isSorted = sortBy === col.key;
              const ariaSort = col.sortable
                ? isSorted
                  ? sortDir === 'desc'
                    ? 'descending'
                    : 'ascending'
                  : 'none'
                : undefined;

              return (
                <th key={col.key} scope="col" className="elms-table__th" aria-sort={ariaSort}>
                  {col.sortable && onSort ? (
                    <button
                      type="button"
                      className="elms-table__sort-btn"
                      onClick={() => onSort(col.key)}
                    >
                      <span>{col.header}</span>
                      {renderSortIcon(col.key)}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr
              key={getRowId(row, index)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={['elms-table__row', onRowClick ? 'elms-table__row--clickable' : '']
                .filter(Boolean)
                .join(' ')}
            >
              {columns.map((col) => (
                <td key={col.key} className="elms-table__td">
                  {col.render ? col.render(row) : row[col.key] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
