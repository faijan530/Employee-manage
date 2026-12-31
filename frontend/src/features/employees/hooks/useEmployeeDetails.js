import { useCallback, useEffect, useState } from 'react';
import { fetchEmployeeById } from '@/services/employeeService';
import { extractErrorMessage } from '@/utils/errorUtils';

export function useEmployeeDetails(employeeId) {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(Boolean(employeeId));
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => {
    setReloadKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!employeeId) return undefined;
    const controller = new AbortController();
    let ignore = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const result = await fetchEmployeeById(employeeId, controller.signal);
        if (!ignore) {
          setEmployee(result);
        }
      } catch (err) {
        if (!ignore && err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
          setError(err.friendlyMessage || extractErrorMessage(err, 'Unable to load employee details.'));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [employeeId, reloadKey]);

  return { employee, loading, error, refetch };
}
