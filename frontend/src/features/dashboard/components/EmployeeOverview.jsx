import { Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Avatar from '@/components/common/Avatar';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import StatusBadge from '@/components/common/StatusBadge';
import DataTable from '@/components/tables/DataTable';
import { ROLE_LABELS } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';

function EmployeeOverview({ employees, loading, error, onRetry }) {
  const navigate = useNavigate();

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
    {
      key: 'actions',
      header: 'Action',
      render: (row) => (
        <Button
          variant="ghost"
          size="small"
          leftIcon={<Eye size={14} />}
          onClick={() => navigate(`/admin/employees/${row.id}`)}
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <Card
      title="Recent Employees"
      description="Latest employee records from the directory"
      actions={
        <Button variant="outline" size="small" onClick={() => navigate(ROUTES.ADMIN_EMPLOYEES)}>
          View All
        </Button>
      }
    >
      <DataTable
        columns={columns}
        rows={employees}
        loading={loading}
        error={error}
        onRetry={onRetry}
        emptyTitle="No employees yet"
        emptyDescription="Add your first employee to start managing leave balances."
      />
    </Card>
  );
}

export default EmployeeOverview;
