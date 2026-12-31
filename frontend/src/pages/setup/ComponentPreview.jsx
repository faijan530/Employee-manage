import { useState } from 'react';
import { CalendarDays, CheckCircle2, Mail, Plus, Users } from 'lucide-react';
import Avatar from '@/components/common/Avatar';
import Breadcrumb from '@/components/common/Breadcrumb';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import EmptyState from '@/components/common/EmptyState';
import ErrorState from '@/components/common/ErrorState';
import Modal from '@/components/common/Modal';
import SearchBar from '@/components/common/SearchBar';
import Skeleton from '@/components/common/Skeleton';
import Spinner from '@/components/common/Spinner';
import StatCard from '@/components/common/StatCard';
import StatusBadge from '@/components/common/StatusBadge';
import Checkbox from '@/components/forms/Checkbox';
import Input from '@/components/forms/Input';
import PasswordInput from '@/components/forms/PasswordInput';
import Select from '@/components/forms/Select';
import Textarea from '@/components/forms/Textarea';
import DataTable from '@/components/tables/DataTable';
import Pagination from '@/components/tables/Pagination';
import { useDebounce } from '@/hooks/useDebounce';
import { notify } from '@/utils/notify';
import '@/styles/pages/componentPreview.css';

// Isolated fixtures strictly for the development-only /component-preview route
const PREVIEW_SWATCHES = [
  { name: 'Primary', hex: '#2563EB', modifier: 'primary' },
  { name: 'Primary Hover', hex: '#1D4ED8', modifier: 'primary-hover' },
  { name: 'Sidebar', hex: '#0F172A', modifier: 'sidebar' },
  { name: 'Page Background', hex: '#F8FAFC', modifier: 'page' },
  { name: 'Success', hex: '#16A34A', modifier: 'success' },
  { name: 'Warning', hex: '#D97706', modifier: 'warning' },
  { name: 'Danger', hex: '#DC2626', modifier: 'danger' },
  { name: 'Secondary Text', hex: '#64748B', modifier: 'muted' },
];

const PREVIEW_ROWS = [
  { id: 1, code: 'EMP-101', name: 'Sample User A', department: 'Engineering', status: 'ACTIVE' },
  { id: 2, code: 'EMP-102', name: 'Sample User B', department: 'Human Resources', status: 'PENDING' },
  { id: 3, code: 'EMP-103', name: 'Sample User C', department: 'Finance', status: 'APPROVED' },
  { id: 4, code: 'EMP-104', name: 'Sample User D', department: 'Operations', status: 'REJECTED' },
  { id: 5, code: 'EMP-105', name: 'Sample User E', department: 'Engineering', status: 'INACTIVE' },
];

const PREVIEW_SELECT_OPTIONS = [
  { value: 'CASUAL', label: 'Casual Leave' },
  { value: 'SICK', label: 'Sick Leave' },
  { value: 'EARNED', label: 'Earned Leave' },
];

function ComponentPreview() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [sortBy, setSortBy] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortDir('asc');
    }
  };

  const handleConfirmDemo = () => {
    setConfirmLoading(true);
    setTimeout(() => {
      setConfirmLoading(false);
      setConfirmOpen(false);
      notify.success('Confirmation dialog action completed');
    }, 600);
  };

  const columns = [
    { key: 'code', header: 'Code', sortable: true },
    {
      key: 'name',
      header: 'Name',
      sortable: true,
      render: (row) => (
        <div className="preview-row">
          <Avatar name={row.name} size="small" />
          <span>{row.name}</span>
        </div>
      ),
    },
    { key: 'department', header: 'Department' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  const filteredRows = PREVIEW_ROWS.filter((row) =>
    `${row.code} ${row.name} ${row.department}`
      .toLowerCase()
      .includes(debouncedSearch.trim().toLowerCase())
  );

  return (
    <main className="preview-page">
      <div className="preview-container">
        <header className="preview-header">
          <Breadcrumb
            items={[
              { label: 'Setup', to: '/' },
              { label: 'Component Preview' },
            ]}
          />
          <h1>ELMS Design System Preview</h1>
          <p className="preview-subtitle">
            Development-only showcase of reusable UI components and tokens. Not exposed in production builds.
          </p>
        </header>

        <Card title="Colour Palette" description="Centralized tokens from src/styles/base/variables.css">
          <div className="preview-grid-4">
            {PREVIEW_SWATCHES.map((swatch) => (
              <div key={swatch.name} className="preview-swatch">
                <div className={`preview-swatch__color preview-swatch__color--${swatch.modifier}`} />
                <div className="preview-swatch__meta">
                  <span className="preview-swatch__name">{swatch.name}</span>
                  <span className="preview-swatch__hex">{swatch.hex}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Typography">
          <div className="preview-typography">
            <h1>Page Heading (28px / Semibold)</h1>
            <h2>Section Heading (18px / Semibold)</h2>
            <h3>Card Heading (16px / Semibold)</h3>
            <p>Body text (14px / Regular) — clean readable copy for forms, tables, and descriptions.</p>
            <span className="preview-typography__meta">Supporting text (12px)</span>
          </div>
        </Card>

        <Card title="Buttons" description="Variants, sizes, icons, loading, and disabled states">
          <div className="preview-stack">
            <div className="preview-row">
              <Button variant="primary" leftIcon={<Plus size={16} />}>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="success" leftIcon={<CheckCircle2 size={16} />}>Approve</Button>
              <Button variant="danger">Deactivate</Button>
              <Button variant="ghost">Ghost</Button>
            </div>
            <div className="preview-row">
              <Button size="small">Small</Button>
              <Button size="medium">Medium</Button>
              <Button size="large">Large</Button>
              <Button loading>Loading</Button>
              <Button disabled>Disabled</Button>
            </div>
          </div>
        </Card>

        <Card title="Form Components" description="Accessible labels, helper text, error states, and password toggle">
          <div className="preview-grid-2">
            <Input label="Email Address" type="email" placeholder="user@elms.com" required leftIcon={<Mail size={15} />} />
            <Input label="Validation Error Example" defaultValue="invalid" error="Please enter a valid value" />
            <PasswordInput label="Password" required helperText="At least 6 characters" />
            <Select label="Leave Type" placeholder="Select leave type" options={PREVIEW_SELECT_OPTIONS} required />
            <Textarea label="Reason" placeholder="Brief reason for your request..." helperText="Max 500 characters" />
            <div className="preview-stack">
              <Input label="Read-only Field" defaultValue="EMP-0001" readOnly />
              <Checkbox label="Confirm policy acknowledgment" helperText="Optional helper note" />
            </div>
          </div>
        </Card>

        <Card title="Stat Cards">
          <div className="preview-grid-3">
            <StatCard title="Employees" value="—" icon={<Users size={20} />} subtitle="Populated via API in Phase 4" variant="primary" />
            <StatCard title="Pending Requests" value="—" icon={<CalendarDays size={20} />} subtitle="Manager queue" variant="warning" />
            <StatCard title="Loading State" value="" loading />
          </div>
        </Card>

        <Card title="Status Badges & Avatars">
          <div className="preview-stack">
            <div className="preview-row">
              <StatusBadge status="ACTIVE" />
              <StatusBadge status="INACTIVE" />
              <StatusBadge status="PENDING" />
              <StatusBadge status="APPROVED" />
              <StatusBadge status="REJECTED" />
              <StatusBadge status="CANCELLED" />
              <StatusBadge status="UNKNOWN_CODE" />
            </div>
            <div className="preview-row">
              <Avatar name="Sample User" size="small" />
              <Avatar name="Alex Morgan" size="medium" />
              <Avatar name="Priya Nair" size="large" />
            </div>
          </div>
        </Card>

        <Card
          title="Search, DataTable & Pagination"
          actions={<SearchBar value={search} onChange={setSearch} placeholder="Search sample rows..." />}
        >
          <div className="preview-stack">
            <DataTable
              columns={columns}
              rows={filteredRows}
              sortBy={sortBy}
              sortDir={sortDir}
              onSort={handleSort}
            />
            <Pagination
              page={page}
              size={size}
              totalElements={filteredRows.length}
              totalPages={Math.max(1, Math.ceil(filteredRows.length / size))}
              onPageChange={setPage}
              onSizeChange={(nextSize) => {
                setSize(nextSize);
                setPage(0);
              }}
            />
          </div>
        </Card>

        <Card title="Modals, Dialogs & Toast Notifications">
          <div className="preview-row">
            <Button variant="primary" onClick={() => setModalOpen(true)}>Open Modal</Button>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>Open Confirm Dialog</Button>
            <Button variant="success" onClick={() => notify.success('Action completed successfully')}>
              Success Toast
            </Button>
            <Button variant="outline" onClick={() => notify.error('Unable to complete the request')}>
              Error Toast
            </Button>
          </div>
        </Card>

        <Card title="Loading, Empty & Error States">
          <div className="preview-stack">
            <div className="preview-row">
              <Spinner size="small" showLabel />
              <Spinner size="medium" />
              <Spinner size="large" />
            </div>
            <Skeleton variant="text" count={2} />
            <div className="preview-grid-2">
              <EmptyState
                title="No leave requests"
                description="Submitted requests will appear here."
                action={<Button size="small">New Request</Button>}
              />
              <ErrorState
                message="Could not reach the server. Please try again."
                onRetry={() => notify.success('Retry triggered')}
              />
            </div>
          </div>
        </Card>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Sample Dialog"
        description="Focus is trapped inside this modal. Press Escape to close."
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Close</Button>
            <Button
              variant="primary"
              onClick={() => {
                setModalOpen(false);
                notify.success('Modal saved');
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <div className="preview-stack">
          <Input label="Sample Input" placeholder="Type here..." />
          <Textarea label="Notes" placeholder="Additional details..." />
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmDemo}
        title="Deactivate Employee?"
        description="This preview confirms a destructive action with loading state support."
        confirmLabel="Deactivate"
        loading={confirmLoading}
      />
    </main>
  );
}

export default ComponentPreview;
