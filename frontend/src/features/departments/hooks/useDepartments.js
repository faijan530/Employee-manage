import { useCallback, useEffect, useState } from 'react';
import { fetchDepartments } from '@/services/departmentService';
import { extractErrorMessage } from '@/utils/errorUtils';

export function useDepartments() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => {
    setReloadKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const result = await fetchDepartments(controller.signal);
        if (!ignore) {
          setDepartments(result);
        }
      } catch (err) {
        if (!ignore && err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
          setError(err.friendlyMessage || extractErrorMessage(err, 'Unable to load departments.'));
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
  }, [reloadKey]);

  return { departments, loading, error, refetch };
}
