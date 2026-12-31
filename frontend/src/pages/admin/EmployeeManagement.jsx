import { UserPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '@/components/common/Button';
import Pagination from '@/components/tables/Pagination';
import { ALLOWED_EMPLOYEE_SORT_FIELDS, EMPLOYEE_PAGE_SIZE_OPTIONS } from '@/constants/employeeConstants';
import { ROUTES } from '@/constants/routes';
import { useDepartments } from '@/features/departments/hooks/useDepartments';
import AssignManagerModal from '@/features/employees/components/AssignManagerModal';
import DeactivateEmployeeModal from '@/features/employees/components/DeactivateEmployeeModal';
import EmployeeFilters from '@/features/employees/components/EmployeeFilters';
import EmployeeTable from '@/features/employees/components/EmployeeTable';
import { useEmployeeMutations } from '@/features/employees/hooks/useEmployeeMutations';
import { useEmployees } from '@/features/employees/hooks/useEmployees';
import { useDebounce } from '@/hooks/useDebounce';
import { notify } from '@/utils/notify';
import '@/styles/pages/employeeManagement.css';

function EmployeeManagement() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSearch = searchParams.get('search') || '';
  const initialDept = searchParams.get('departmentId') || '';
  const initialActive = searchParams.get('active') || '';
  const initialSortBy = ALLOWED_EMPLOYEE_SORT_FIELDS.includes(searchParams.get('sortBy'))
    ? searchParams.get('sortBy')
    : 'id';
  const initialSortDir = searchParams.get('sortDir') === 'desc' ? 'desc' : 'asc';
  const initialPage = Math.max(0, Number(searchParams.get('page')) || 0);
  const initialSize = EMPLOYEE_PAGE_SIZE_OPTIONS.includes(Number(searchParams.get('size')))
    ? Number(searchParams.get('size'))
    : 10;

  const [search, setSearch] = useState(initialSearch);
  const debouncedSearch = useDebounce(search, 400);
  const [departmentId, setDepartmentId] = useState(initialDept);
  const [active, setActive] = useState(initialActive);
  const [sortBy, setSortBy] = useState(initialSortBy);
  const [sortDir, setSortDir] = useState(initialSortDir);
  const [page, setPage] = useState(initialPage);
  const [size, setSize] = useState(initialSize);

  const [managerTarget, setManagerTarget] = useState(null);
  const [deactivateTarget, setDeactivateTarget] = useState(null);

  const { departments } = useDepartments();
  const { assignManager, deactivateEmployee, isSubmitting } = useEmployeeMutations();
  const { data, loading, error, refetch } = useEmployees({
    page,
    size,
    sortBy,
    sortDir,
    active,
    departmentId,
    search: debouncedSearch,
  });

  useEffect(() => {
    const next = {};
    if (debouncedSearch.trim()) next.search = debouncedSearch.trim();
    if (departmentId) next.departmentId = departmentId;
    if (active) next.active = active;
    if (sortBy !== 'id') next.sortBy = sortBy;
    if (sortDir !== 'asc') next.sortDir = sortDir;
    if (page > 0) next.page = String(page);
    if (size !== 10) next.size = String(size);
    setSearchParams(next, { replace: true });
  }, [debouncedSearch, departmentId, active, sortBy, sortDir, page, size, setSearchParams]);

  const handleSort = (field) => {
    if (!ALLOWED_EMPLOYEE_SORT_FIELDS.includes(field)) return;
    if (sortBy === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDir('asc');
    }
    setPage(0);
  };

  const handleClearFilters = () => {
    setSearch('');
    setDepartmentId('');
    setActive('');
    setSortBy('id');
    setSortDir('asc');
    setPage(0);
  };

  const hasActiveFilters = Boolean(search.trim() || departmentId || active);

  const handleAssignManager = async (empId, mgrId) => {
    await assignManager(empId, mgrId);
    notify.success('Reporting manager updated');
    setManagerTarget(null);
    refetch();
  };

  const handleDeactivate = async (empId) => {
    try {
      await deactivateEmployee(empId);
      notify.success('Employee deactivated');
      setDeactivateTarget(null);
      refetch();
    } catch (err) {
      notify.error(err.friendlyMessage || 'Unable to deactivate employee');
    }
  };

  return (
    <div className="employee-mgmt">
      <div className="employee-mgmt__header">
        <div>
          <p className="employee-mgmt__subtitle">
            Search, onboard, update, and manage employee access across departments.
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={<UserPlus size={16} />}
          onClick={() => navigate(ROUTES.ADMIN_EMPLOYEE_NEW)}
        >
          Add Employee
        </Button>
      </div>

      <EmployeeFilters
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(0);
        }}
        departmentId={departmentId}
        onDepartmentChange={(val) => {
          setDepartmentId(val);
          setPage(0);
        }}
        active={active}
        onActiveChange={(val) => {
          setActive(val);
          setPage(0);
        }}
        departments={departments}
        hasActiveFilters={hasActiveFilters}
        onClear={handleClearFilters}
        onRefresh={refetch}
      />

      <EmployeeTable
        employees={data.content}
        loading={loading}
        error={error}
        sortBy={sortBy}
        sortDir={sortDir}
        onSort={handleSort}
        onRetry={refetch}
        onView={(emp) => navigate(`/admin/employees/${emp.id}`)}
        onEdit={(emp) => navigate(`/admin/employees/${emp.id}/edit`)}
        onAssignManager={(emp) => setManagerTarget(emp)}
        onViewBalances={(emp) => navigate(`${ROUTES.ADMIN_LEAVE_BALANCES}?employeeId=${emp.id}`)}
        onDeactivate={(emp) => setDeactivateTarget(emp)}
        emptyTitle={hasActiveFilters ? 'No matching employees' : 'No employees found'}
        emptyDescription={
          hasActiveFilters
            ? 'Try adjusting or clearing your search and filters.'
            : 'Add your first employee to populate the directory.'
        }
        emptyAction={
          hasActiveFilters ? (
            <Button variant="outline" size="small" onClick={handleClearFilters}>
              Clear Filters
            </Button>
          ) : (
            <Button variant="primary" size="small" onClick={() => navigate(ROUTES.ADMIN_EMPLOYEE_NEW)}>
              Add Employee
            </Button>
          )
        }
      />

      <Pagination
        page={data.page}
        size={data.size}
        totalElements={data.totalElements}
        totalPages={data.totalPages}
        onPageChange={setPage}
        onSizeChange={(nextSize) => {
          setSize(nextSize);
          setPage(0);
        }}
        pageSizeOptions={EMPLOYEE_PAGE_SIZE_OPTIONS}
      />

      <AssignManagerModal
        isOpen={Boolean(managerTarget)}
        employee={managerTarget}
        submitting={isSubmitting}
        onClose={() => setManagerTarget(null)}
        onAssign={handleAssignManager}
      />

      <DeactivateEmployeeModal
        isOpen={Boolean(deactivateTarget)}
        employee={deactivateTarget}
        loading={isSubmitting}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={handleDeactivate}
      />
    </div>
  );
}

export default EmployeeManagement;
