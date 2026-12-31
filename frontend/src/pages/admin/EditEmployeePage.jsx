import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ErrorState from '@/components/common/ErrorState';
import Skeleton from '@/components/common/Skeleton';
import { ROUTES } from '@/constants/routes';
import { useDepartments } from '@/features/departments/hooks/useDepartments';
import EmployeeForm from '@/features/employees/components/EmployeeForm';
import { useEmployeeDetails } from '@/features/employees/hooks/useEmployeeDetails';
import { useEmployeeMutations } from '@/features/employees/hooks/useEmployeeMutations';
import { fetchEligibleManagers } from '@/services/employeeService';
import { notify } from '@/utils/notify';

function EditEmployeePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { employee, loading, error, refetch } = useEmployeeDetails(id);
  const { departments } = useDepartments();
  const { updateEmployee, isSubmitting } = useEmployeeMutations();
  const [managers, setManagers] = useState([]);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetchEligibleManagers(id, controller.signal)
      .then(setManagers)
      .catch(() => setManagers([]));
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return <Skeleton variant="card" count={3} />;
  }

  if (error || !employee) {
    return <ErrorState message={error || 'Employee not found.'} onRetry={refetch} />;
  }

  const handleSubmit = async (payload) => {
    setFormError('');
    try {
      await updateEmployee(id, payload);
      notify.success('Employee updated successfully');
      navigate(`/admin/employees/${id}`, { replace: true });
    } catch (err) {
      setFormError(err.friendlyMessage || 'Unable to update employee.');
      throw err;
    }
  };

  return (
    <EmployeeForm
      mode="edit"
      initialValues={employee}
      departments={departments}
      managers={managers}
      submitting={isSubmitting}
      formError={formError}
      onSubmit={handleSubmit}
      onCancel={() => navigate(`/admin/employees/${id}`)}
    />
  );
}

export default EditEmployeePage;
