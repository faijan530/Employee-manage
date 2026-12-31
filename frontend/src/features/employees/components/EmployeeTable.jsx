import { Eye, Pencil, UserCog, UserX, Wallet } from 'lucide-react';
import Avatar from '@/components/common/Avatar';
import StatusBadge from '@/components/common/StatusBadge';
import DataTable from '@/components/tables/DataTable';
import { ROLE_LABELS } from '@/constants/roles';
import '@/styles/components/employeeTable.css';

function EmployeeTable({
  employees,
  loading,
  error,
  sortBy,
  sortDir,
  onSort,
  onRetry,
  onView,
  onEdit,
  onAssignManager,
  onViewBalances,
  onDeactivate,
  emptyTitle,
  emptyDescription,
  emptyAction,
}) {
  const columns = [
    { key: 'employeeCode', header: 'Code', sortable: true },
    {
      key: 'firstName',
      header: 'Employee',
      sortable: true,
      render: (row) => (
        <div className="employee-table__identity">
          <Avatar name={`${row.firstName} ${row.lastName}`} size="small" />
          <div className="employee-table__identity-meta">
            <span className="employee-table__name">{`${row.firstName} ${row.lastName}`}</span>
            <span className="employee-table__email">{row.email}</span>
          </div>
        </div>
      ),
    },
    { key: 'departmentName', header: 'Department' },
    {
      key: 'role',
      header: 'Role',
      render: (row) => ROLE_LABELS[row.role] || row.role,
    },
    {
      key: 'managerName',
      header: 'Reporting Manager',
      render: (row) => row.managerName || '—',
    },
    {
      key: 'active',
      header: 'Status',
      sortable: true,
      render: (row) => <StatusBadge status={row.active ? 'ACTIVE' : 'INACTIVE'} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="employee-table__actions">
          <button
            type="button"
            className="employee-table__action-btn"
            onClick={() => onView(row)}
            title="View details"
            aria-label={`View ${row.firstName} ${row.lastName}`}
          >
            <Eye size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="employee-table__action-btn"
            onClick={() => onEdit(row)}
            title="Edit employee"
            aria-label={`Edit ${row.firstName} ${row.lastName}`}
          >
            <Pencil size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="employee-table__action-btn"
            onClick={() => onAssignManager(row)}
            disabled={!row.active}
            title="Assign manager"
            aria-label={`Assign manager for ${row.firstName} ${row.lastName}`}
          >
            <UserCog size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="employee-table__action-btn"
            onClick={() => onViewBalances(row)}
            title="View leave balances"
            aria-label={`View leave balances for ${row.firstName} ${row.lastName}`}
          >
            <Wallet size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="employee-table__action-btn employee-table__action-btn--danger"
            onClick={() => onDeactivate(row)}
            disabled={!row.active}
            title={row.active ? 'Deactivate employee' : 'Already inactive'}
            aria-label={`Deactivate ${row.firstName} ${row.lastName}`}
          >
            <UserX size={15} aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={employees}
      loading={loading}
      error={error}
      sortBy={sortBy}
      sortDir={sortDir}
      onSort={onSort}
      onRetry={onRetry}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      emptyAction={emptyAction}
    />
  );
}

export default EmployeeTable;
