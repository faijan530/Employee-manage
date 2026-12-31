import { Building2, UserCheck, UserX, Users } from 'lucide-react';
import StatCard from '@/components/common/StatCard';
import '@/styles/components/adminStatCards.css';

function AdminStatCards({ stats, departmentCount, loading }) {
  return (
    <section className="admin-stats" aria-label="Organization summary">
      <StatCard
        title="Total Employees"
        value={stats.totalEmployees}
        icon={<Users size={20} />}
        variant="primary"
        loading={loading}
      />
      <StatCard
        title="Active Employees"
        value={stats.activeEmployees}
        icon={<UserCheck size={20} />}
        variant="success"
        loading={loading}
      />
      <StatCard
        title="Inactive Employees"
        value={stats.inactiveEmployees}
        icon={<UserX size={20} />}
        variant="neutral"
        loading={loading}
      />
      <StatCard
        title="Departments"
        value={departmentCount}
        icon={<Building2 size={20} />}
        variant="warning"
        loading={loading}
      />
    </section>
  );
}

export default AdminStatCards;
