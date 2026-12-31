import { useEffect, useState } from 'react';
import { getCurrentUserRequest } from '@/api/authApi';
import ErrorState from '@/components/common/ErrorState';
import Skeleton from '@/components/common/Skeleton';
import EmployeeDetails from '@/features/employees/components/EmployeeDetails';
import '@/styles/pages/employeeDetails.css';

function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await getCurrentUserRequest();
        if (!ignore) {
          setProfile(res.data?.data || null);
        }
      } catch (err) {
        if (!ignore && err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
          setError(err.friendlyMessage || 'Unable to load your profile.');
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

  if (loading) {
    return <Skeleton variant="card" />;
  }

  if (error || !profile) {
    return <ErrorState message={error || 'Profile not found.'} onRetry={() => setReloadKey((k) => k + 1)} />;
  }

  return (
    <div className="employee-details-page">
      <EmployeeDetails employee={profile} />
    </div>
  );
}

export default ProfilePage;
