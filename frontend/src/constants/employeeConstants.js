export const ALLOWED_EMPLOYEE_SORT_FIELDS = [
  'id',
  'employeeCode',
  'firstName',
  'lastName',
  'designation',
  'joinDate',
  'active',
  'createdAt',
  'updatedAt',
];

export const ACTIVE_FILTER_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'true', label: 'Active' },
  { value: 'false', label: 'Inactive' },
];

export const EMPLOYEE_PAGE_SIZE_OPTIONS = [10, 20, 50];
