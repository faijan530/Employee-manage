import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Card from '@/components/common/Card';
import EmptyState from '@/components/common/EmptyState';
import Select from '@/components/forms/Select';
import EmployeeLeaveBalance from '@/features/leaves/components/EmployeeLeaveBalance';
import { fetchEmployees } from '@/services/employeeService';
import { fetchEmployeeLeaveBalances } from '@/services/leaveBalanceService';
import '@/styles/pages/leaveBalances.css';

function LeaveBalancesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentYear = new Date().getFullYear();

  const [employees, setEmployees] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(searchParams.get('employeeId') || '');
  const [year, setYear] = useState(String(currentYear));
  const [balances, setBalances] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchEmployees({ page: 0, size: 100, sortBy: 'firstName', sortDir: 'asc' }, controller.signal)
      .then((res) => setEmployees(res?.content || []))
      .catch(() => setEmployees([]));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selectedEmployeeId) {
      setBalances([]);
      return undefined;
    }
    const controller = new AbortController();
    let ignore = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const result = await fetchEmployeeLeaveBalances(selectedEmployeeId, Number(year), controller.signal);
        if (!ignore) {
          setBalances(result);
        }
      } catch (err) {
        if (!ignore && err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
          setError(err.friendlyMessage || 'Unable to load leave balances.');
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
  }, [selectedEmployeeId, year, reloadKey]);

  const handleEmployeeChange = useCallback(
    (value) => {
      setSelectedEmployeeId(value);
      setSearchParams(value ? { employeeId: value } : {}, { replace: true });
    },
    [setSearchParams]
  );

  const employeeOptions = employees.map((emp) => ({
    value: String(emp.id),
    label: `${emp.firstName} ${emp.lastName} (${emp.employeeCode})`,
  }));

  const yearOptions = [currentYear - 1, currentYear, currentYear + 1].map((y) => ({
    value: String(y),
    label: String(y),
  }));

  return (
    <div className="leave-balances-page">
      <Card title="Select Employee & Year" description="View annual leave entitlements, usage, and remaining days">
        <div className="leave-balances-page__controls">
          <Select
            label="Employee"
            placeholder="Select an employee"
            value={selectedEmployeeId}
            onChange={(event) => handleEmployeeChange(event.target.value)}
            options={employeeOptions}
          />
          <Select
            label="Year"
            value={year}
            onChange={(event) => setYear(event.target.value)}
            options={yearOptions}
          />
        </div>
      </Card>

      {selectedEmployeeId ? (
        <EmployeeLeaveBalance
          balances={balances}
          loading={loading}
          error={error}
          year={year}
          onRetry={() => setReloadKey((prev) => prev + 1)}
        />
      ) : (
        <EmptyState
          title="No employee selected"
          description="Choose an employee above to view their annual leave balances."
        />
      )}
    </div>
  );
}

export default LeaveBalancesPage;
