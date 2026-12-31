import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { useDepartments } from '@/features/departments/hooks/useDepartments';
import EmployeeForm from '@/features/employees/components/EmployeeForm';
import { useEmployeeMutations } from '@/features/employees/hooks/useEmployeeMutations';
import { fetchEligibleManagers } from '@/services/employeeService';
import { notify } from '@/utils/notify';

function AddEmployeePage() {
  const navigate = useNavigate();
  const { departments } = useDepartments();
  const { createEmployee, isSubmitting } = useEmployeeMutations();
  const [managers, setManagers] = useState([]);
  const [formError, setFormError] = useState('');
  const idempotencyKeyRef = useRef(crypto.randomUUID());

  useEffect(() => {
    const controller = new AbortController();
    fetchEligibleManagers(null, controller.signal)
      .then(setManagers)
      .catch(() => setManagers([]));
    return () => controller.abort();
  }, []);

  const handleSubmit = async (payload) => {
    setFormError('');
    try {
      const created = await createEmployee(payload, idempotencyKeyRef.current);
      idempotencyKeyRef.current = crypto.randomUUID();
      notify.success('Employee created successfully');
      navigate(`/admin/employees/${created.id}`, { replace: true });
    } catch (error) {
      setFormError(error.friendlyMessage || 'Unable to create employee.');
      throw error;
    }
  };

  return (
    <EmployeeForm
      mode="create"
      departments={departments}
      managers={managers}
      submitting={isSubmitting}
      formError={formError}
      onSubmit={handleSubmit}
      onCancel={() => navigate(ROUTES.ADMIN_EMPLOYEES)}
    />
  );
}

export default AddEmployeePage;
