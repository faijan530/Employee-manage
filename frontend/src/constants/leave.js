export const LEAVE_TYPES = {
  CASUAL: 'CASUAL',
  SICK: 'SICK',
  EARNED: 'EARNED',
};

export const LEAVE_TYPE_LABELS = {
  [LEAVE_TYPES.CASUAL]: 'Casual Leave',
  [LEAVE_TYPES.SICK]: 'Sick Leave',
  [LEAVE_TYPES.EARNED]: 'Earned Leave',
};

export const LEAVE_TYPE_OPTIONS = [
  { value: LEAVE_TYPES.CASUAL, label: 'Casual Leave' },
  { value: LEAVE_TYPES.SICK, label: 'Sick Leave' },
  { value: LEAVE_TYPES.EARNED, label: 'Earned Leave' },
];

export const LEAVE_STATUSES = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  CANCELLED: 'CANCELLED',
};

export const LEAVE_STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: LEAVE_STATUSES.PENDING, label: 'Pending' },
  { value: LEAVE_STATUSES.APPROVED, label: 'Approved' },
  { value: LEAVE_STATUSES.REJECTED, label: 'Rejected' },
  { value: LEAVE_STATUSES.CANCELLED, label: 'Cancelled' },
];
