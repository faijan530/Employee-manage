import DepartmentList from '@/features/departments/components/DepartmentList';
import { useDepartments } from '@/features/departments/hooks/useDepartments';
import '@/styles/pages/departments.css';

function DepartmentsPage() {
  const { departments, loading, error, refetch } = useDepartments();

  return (
    <div className="departments-page">
      <p className="departments-page__subtitle">
        Organization departments configured via Flyway migrations (read-only).
      </p>
      <DepartmentList
        departments={departments}
        loading={loading}
        error={error}
        onRetry={refetch}
      />
    </div>
  );
}

export default DepartmentsPage;
