import { useCallback, useState } from 'react';
import {
  assignManager,
  createEmployee,
  deactivateEmployee,
  updateEmployee,
} from '@/services/employeeService';

export function useEmployeeMutations() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const runMutation = useCallback(async (action) => {
    setIsSubmitting(true);
    try {
      return await action();
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  return {
    isSubmitting,
    createEmployee: useCallback(
      (payload, idempotencyKey) => runMutation(() => createEmployee(payload, idempotencyKey)),
      [runMutation]
    ),
    updateEmployee: useCallback((id, payload) => runMutation(() => updateEmployee(id, payload)), [runMutation]),
    assignManager: useCallback((id, managerId) => runMutation(() => assignManager(id, managerId)), [runMutation]),
    deactivateEmployee: useCallback((id) => runMutation(() => deactivateEmployee(id)), [runMutation]),
  };
}
