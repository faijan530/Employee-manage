import { useState } from 'react';
import Avatar from '@/components/common/Avatar';
import StatusBadge from '@/components/common/StatusBadge';
import DataTable from '@/components/tables/DataTable';
import Pagination from '@/components/tables/Pagination';
import { EMPLOYEE_PAGE_SIZE_OPTIONS } from '@/constants/employeeConstants';
import { ROLE_LABELS } from '@/constants/roles';
import { useTeamEmployees } from '@/features/employees/hooks/useTeamEmployees';
import '@/styles/components/employeeTable.css';

function TeamPage() {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const { data, loading, error, refetch } = useTeamEmployees({ page, size });

  const columns = [
    { key: 'employeeCode', header: 'Code' },
    {
      key: 'name',
      header: 'Employee',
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
    { key: 'designation', header: 'Designation' },
    { key: 'departmentName', header: 'Department' },
    {
      key: 'role',
      header: 'Role',
      render: (row) => ROLE_LABELS[row.role] || row.role,
    },
    {
      key: 'active',
      header: 'Status',
      render: (row) => <StatusBadge status={row.active ? 'ACTIVE' : 'INACTIVE'} />,
    },
  ];

  return (
    <div className="manager-dashboard">
      <DataTable
        columns={columns}
        rows={data.content}
        loading={loading}
        error={error}
        onRetry={refetch}
        emptyTitle="No direct reports assigned"
        emptyDescription="Employees assigned to you as their reporting manager will appear here."
      />
      <Pagination
        page={data.page}
        size={data.size}
        totalElements={data.totalElements}
        totalPages={data.totalPages}
        onPageChange={setPage}
        onSizeChange={(nextSize) => {
          setSize(nextSize);
          setPage(0);
        }}
        pageSizeOptions={EMPLOYEE_PAGE_SIZE_OPTIONS}
      />
    </div>
  );
}

export default TeamPage;
