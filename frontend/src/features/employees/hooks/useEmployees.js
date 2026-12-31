import { useCallback, useEffect, useState } from 'react';
import { fetchEmployees } from '@/services/employeeService';
import { extractErrorMessage } from '@/utils/errorUtils';

export function useEmployees(params) {
  const [data, setData] = useState({
    content: [],
    page: 0,
    size: params?.size || 10,
    totalElements: 0,
    totalPages: 0,
    last: true,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => {
    setReloadKey((prev) => prev + 1);
  }, []);

  const { page, size, sortBy, sortDir, active, departmentId, search } = params;

  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const result = await fetchEmployees(
          { page, size, sortBy, sortDir, active, departmentId, search },
          controller.signal
        );
        if (!ignore && result) {
          setData(result);
        }
      } catch (err) {
        if (!ignore && err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
          setError(err.friendlyMessage || extractErrorMessage(err, 'Unable to load employees.'));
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
  }, [page, size, sortBy, sortDir, active, departmentId, search, reloadKey]);

  return { data, loading, error, refetch };
}
