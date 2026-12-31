import { useState } from 'react';
import Card from '@/components/common/Card';
import Select from '@/components/forms/Select';
import EmployeeLeaveBalance from '@/features/leaves/components/EmployeeLeaveBalance';
import { useMyLeaveBalances } from '@/features/leaves/hooks/useMyLeaveBalances';
import '@/styles/pages/leaveBalances.css';

function LeaveBalancePage() {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(String(currentYear));
  const { balances, loading, error, refetch } = useMyLeaveBalances(Number(year));

  const yearOptions = [currentYear - 1, currentYear, currentYear + 1].map((y) => ({
    value: String(y),
    label: String(y),
  }));

  return (
    <div className="leave-balances-page">
      <Card title="Annual Leave Balance" description="View your allocated, used, and remaining leave days">
        <div className="leave-balances-page__controls">
          <Select
            label="Year"
            value={year}
            onChange={(event) => setYear(event.target.value)}
            options={yearOptions}
          />
        </div>
      </Card>

      <EmployeeLeaveBalance
        balances={balances}
        loading={loading}
        error={error}
        year={year}
        onRetry={refetch}
      />
    </div>
  );
}

export default LeaveBalancePage;
