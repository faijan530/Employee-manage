import { useCallback, useEffect, useState } from 'react';
import { fetchMyLeaveBalances } from '@/services/leaveBalanceService';
import { extractErrorMessage } from '@/utils/errorUtils';

export function useMyLeaveBalances(year) {
  const [balances, setBalances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => setReloadKey((prev) => prev + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const result = await fetchMyLeaveBalances(year, controller.signal);
        if (!ignore) {
          setBalances(result);
        }
      } catch (err) {
        if (!ignore && err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
          setError(err.friendlyMessage || extractErrorMessage(err, 'Unable to load leave balances.'));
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
  }, [year, reloadKey]);

  return { balances, loading, error, refetch };
}
