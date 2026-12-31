import { Building2 } from 'lucide-react';
import Card from '@/components/common/Card';
import EmptyState from '@/components/common/EmptyState';
import ErrorState from '@/components/common/ErrorState';
import Skeleton from '@/components/common/Skeleton';

function DepartmentList({ departments, loading, error, onRetry }) {
  if (loading) {
    return (
      <div className="departments-grid">
        <Skeleton variant="card" count={4} />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (departments.length === 0) {
    return <EmptyState title="No departments found" description="Departments are seeded via database migrations." />;
  }

  return (
    <div className="departments-grid">
      {departments.map((dept) => (
        <Card
          key={dept.id}
          title={dept.name}
          description={`Code: ${dept.code}`}
          actions={
            <span className="department-card__icon" aria-hidden="true">
              <Building2 size={18} />
            </span>
          }
        >
          <p className="department-card__desc">{dept.description || 'No description provided.'}</p>
        </Card>
      ))}
    </div>
  );
}

export default DepartmentList;
