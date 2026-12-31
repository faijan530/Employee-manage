import { RotateCw, X } from 'lucide-react';
import Button from '@/components/common/Button';
import SearchBar from '@/components/common/SearchBar';
import Select from '@/components/forms/Select';
import { ACTIVE_FILTER_OPTIONS } from '@/constants/employeeConstants';
import '@/styles/components/employeeFilters.css';

function EmployeeFilters({
  search,
  onSearchChange,
  departmentId,
  onDepartmentChange,
  active,
  onActiveChange,
  departments,
  onClear,
  onRefresh,
  hasActiveFilters,
}) {
  const departmentOptions = [
    { value: '', label: 'All Departments' },
    ...departments.map((d) => ({ value: String(d.id), label: d.name })),
  ];

  return (
    <div className="employee-filters">
      <div className="employee-filters__controls">
        <SearchBar
          value={search}
          onChange={onSearchChange}
          placeholder="Search name, email, or code..."
          label="Search employees"
        />

        <div className="employee-filters__select">
          <Select
            aria-label="Filter by department"
            value={departmentId}
            onChange={(event) => onDepartmentChange(event.target.value)}
            options={departmentOptions}
          />
        </div>

        <div className="employee-filters__select">
          <Select
            aria-label="Filter by status"
            value={active}
            onChange={(event) => onActiveChange(event.target.value)}
            options={ACTIVE_FILTER_OPTIONS}
          />
        </div>
      </div>

      <div className="employee-filters__actions">
        {hasActiveFilters && (
          <Button variant="ghost" size="small" leftIcon={<X size={14} />} onClick={onClear}>
            Clear
          </Button>
        )}
        <Button variant="outline" size="small" leftIcon={<RotateCw size={14} />} onClick={onRefresh}>
          Refresh
        </Button>
      </div>
    </div>
  );
}

export default EmployeeFilters;
