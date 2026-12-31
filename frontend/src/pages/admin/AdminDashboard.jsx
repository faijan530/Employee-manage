import { Building2, UserPlus, Users, Wallet } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import { ROUTES } from '@/constants/routes';
import AdminStatCards from '@/features/dashboard/components/AdminStatCards';
import EmployeeOverview from '@/features/dashboard/components/EmployeeOverview';
import { fetchDepartments } from '@/services/departmentService';
import { fetchAdminDashboardStats, fetchEmployees } from '@/services/employeeService';
import { extractErrorMessage } from '@/utils/errorUtils';
import '@/styles/pages/adminDashboard.css';

function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalEmployees: 0, activeEmployees: 0, inactiveEmployees: 0 });
  const [departmentCount, setDepartmentCount] = useState(0);
  const [recentEmployees, setRecentEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const handleRetry = useCallback(() => setReloadKey((prev) => prev + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const [statsData, departmentsData, recentData] = await Promise.all([
          fetchAdminDashboardStats(controller.signal),
          fetchDepartments(controller.signal),
          fetchEmployees({ page: 0, size: 5, sortBy: 'createdAt', sortDir: 'desc' }, controller.signal),
        ]);
        if (!ignore) {
          setStats(statsData);
          setDepartmentCount(departmentsData.length);
          setRecentEmployees(recentData?.content || []);
        }
      } catch (err) {
        if (!ignore && err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
          setError(err.friendlyMessage || extractErrorMessage(err, 'Unable to load dashboard data.'));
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

  return (
    <div className="admin-dashboard">
      <AdminStatCards stats={stats} departmentCount={departmentCount} loading={loading} />

      <Card title="Quick Actions" description="Common administrative workflows">
        <div className="admin-dashboard__actions">
          <Button
            variant="primary"
            leftIcon={<UserPlus size={16} />}
            onClick={() => navigate(ROUTES.ADMIN_EMPLOYEE_NEW)}
          >
            Add Employee
          </Button>
          <Button
            variant="outline"
            leftIcon={<Users size={16} />}
            onClick={() => navigate(ROUTES.ADMIN_EMPLOYEES)}
          >
            View Employees
          </Button>
          <Button
            variant="outline"
            leftIcon={<Building2 size={16} />}
            onClick={() => navigate(ROUTES.ADMIN_DEPARTMENTS)}
          >
            View Departments
          </Button>
          <Button
            variant="outline"
            leftIcon={<Wallet size={16} />}
            onClick={() => navigate(ROUTES.ADMIN_LEAVE_BALANCES)}
          >
            View Leave Balances
          </Button>
        </div>
      </Card>

      <EmployeeOverview
        employees={recentEmployees}
        loading={loading}
        error={error}
        onRetry={handleRetry}
      />
    </div>
  );
}

export default AdminDashboard;
