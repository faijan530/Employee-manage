import { ArrowLeft, Pencil, UserCog, UserX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '@/components/common/Button';
import ErrorState from '@/components/common/ErrorState';
import Skeleton from '@/components/common/Skeleton';
import { ROUTES } from '@/constants/routes';
import AssignManagerModal from '@/features/employees/components/AssignManagerModal';
import DeactivateEmployeeModal from '@/features/employees/components/DeactivateEmployeeModal';
import EmployeeDetails from '@/features/employees/components/EmployeeDetails';
import { useEmployeeDetails } from '@/features/employees/hooks/useEmployeeDetails';
import { useEmployeeMutations } from '@/features/employees/hooks/useEmployeeMutations';
import EmployeeLeaveBalance from '@/features/leaves/components/EmployeeLeaveBalance';
import { fetchEmployeeLeaveBalances } from '@/services/leaveBalanceService';
import { notify } from '@/utils/notify';
import '@/styles/pages/employeeDetails.css';
import '@/styles/pages/leaveBalances.css';

function EmployeeDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();
  const { employee, loading, error, refetch } = useEmployeeDetails(id);
  const { assignManager, deactivateEmployee, isSubmitting } = useEmployeeMutations();

  const [balances, setBalances] = useState([]);
  const [balanceLoading, setBalanceLoading] = useState(true);
  const [balanceError, setBalanceError] = useState('');
  const [managerOpen, setManagerOpen] = useState(false);
  const [deactivateOpen, setDeactivateOpen] = useState(false);

  useEffect(() => {
    if (!id) return undefined;
    const controller = new AbortController();
    let ignore = false;

    async function loadBalances() {
      setBalanceLoading(true);
      setBalanceError('');
      try {
        const result = await fetchEmployeeLeaveBalances(id, currentYear, controller.signal);
        if (!ignore) {
          setBalances(result);
        }
      } catch (err) {
        if (!ignore && err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
          setBalanceError(err.friendlyMessage || 'Unable to load leave balances.');
        }
      } finally {
        if (!ignore) {
          setBalanceLoading(false);
        }
      }
    }

    loadBalances();
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [id, currentYear]);

  if (loading) {
    return <Skeleton variant="card" count={2} />;
  }

  if (error || !employee) {
    return <ErrorState message={error || 'Employee not found.'} onRetry={refetch} />;
  }

  const handleAssignManager = async (empId, mgrId) => {
    await assignManager(empId, mgrId);
    notify.success('Reporting manager updated');
    setManagerOpen(false);
    refetch();
  };

  const handleDeactivate = async (empId) => {
    try {
      await deactivateEmployee(empId);
      notify.success('Employee deactivated');
      setDeactivateOpen(false);
      refetch();
    } catch (err) {
      notify.error(err.friendlyMessage || 'Unable to deactivate employee');
    }
  };

  return (
    <div className="employee-details-page">
      <div className="employee-details-page__toolbar">
        <Button
          variant="ghost"
          size="small"
          leftIcon={<ArrowLeft size={16} />}
          onClick={() => navigate(ROUTES.ADMIN_EMPLOYEES)}
        >
          Back to Employees
        </Button>

        <div className="employee-details-page__actions">
          <Button
            variant="outline"
            size="small"
            leftIcon={<Pencil size={14} />}
            onClick={() => navigate(`/admin/employees/${id}/edit`)}
          >
            Edit
          </Button>
          <Button
            variant="outline"
            size="small"
            leftIcon={<UserCog size={15} />}
            disabled={!employee.active}
            onClick={() => setManagerOpen(true)}
          >
            Assign Manager
          </Button>
          <Button
            variant="danger"
            size="small"
            leftIcon={<UserX size={15} />}
            disabled={!employee.active}
            onClick={() => setDeactivateOpen(true)}
          >
            Deactivate
          </Button>
        </div>
      </div>

      <EmployeeDetails employee={employee} />

      <h3 className="employee-details-page__section-title">Leave Balances ({currentYear})</h3>
      <EmployeeLeaveBalance
        balances={balances}
        loading={balanceLoading}
        error={balanceError}
        year={currentYear}
        onRetry={() => window.location.reload()}
      />

      <AssignManagerModal
        isOpen={managerOpen}
        employee={employee}
        submitting={isSubmitting}
        onClose={() => setManagerOpen(false)}
        onAssign={handleAssignManager}
      />

      <DeactivateEmployeeModal
        isOpen={deactivateOpen}
        employee={employee}
        loading={isSubmitting}
        onClose={() => setDeactivateOpen(false)}
        onConfirm={handleDeactivate}
      />
    </div>
  );
}

export default EmployeeDetailsPage;
