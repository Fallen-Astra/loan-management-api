export const LoanStatus = {
  Pending: 'Pending',
  Approved: 'Approved',
  Rejected: 'Rejected',
  Completed: 'Completed',
} as const;

export const LOAN_STATUSES = Object.values(LoanStatus);