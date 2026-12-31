import Avatar from '@/components/common/Avatar';
import Card from '@/components/common/Card';
import StatusBadge from '@/components/common/StatusBadge';
import { ROLE_LABELS } from '@/constants/roles';
import { formatDate } from '@/utils/dateUtils';

function EmployeeDetails({ employee }) {
  return (
    <Card>
      <div className="employee-details__hero">
        <Avatar name={`${employee.firstName} ${employee.lastName}`} size="large" />
        <div className="employee-details__heading">
          <h2 className="employee-details__name">{`${employee.firstName} ${employee.lastName}`}</h2>
          <p className="employee-details__sub">{`${employee.designation} · ${employee.employeeCode}`}</p>
        </div>
        <StatusBadge status={employee.active ? 'ACTIVE' : 'INACTIVE'} />
      </div>

      <dl className="employee-details__grid">
        <div className="employee-details__item">
          <dt className="employee-details__label">Email</dt>
          <dd className="employee-details__value">{employee.email}</dd>
        </div>
        <div className="employee-details__item">
          <dt className="employee-details__label">Phone</dt>
          <dd className="employee-details__value">{employee.phone || '—'}</dd>
        </div>
        <div className="employee-details__item">
          <dt className="employee-details__label">Department</dt>
          <dd className="employee-details__value">{`${employee.departmentName} (${employee.departmentCode})`}</dd>
        </div>
        <div className="employee-details__item">
          <dt className="employee-details__label">Role</dt>
          <dd className="employee-details__value">{ROLE_LABELS[employee.role] || employee.role}</dd>
        </div>
        <div className="employee-details__item">
          <dt className="employee-details__label">Reporting Manager</dt>
          <dd className="employee-details__value">{employee.managerName || 'None assigned'}</dd>
        </div>
        <div className="employee-details__item">
          <dt className="employee-details__label">Joining Date</dt>
          <dd className="employee-details__value">{formatDate(employee.joinDate)}</dd>
        </div>
      </dl>
    </Card>
  );
}

export default EmployeeDetails;
