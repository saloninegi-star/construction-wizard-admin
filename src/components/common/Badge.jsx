const TONES = {
  Published: 'success',
  Completed: 'success',
  Active: 'success',
  Paid: 'success',
  Confirmed: 'success',
  Approved: 'success',
  APPROVED: 'success',
  Verified: 'success',
  REINSTATED: 'success',
  Upcoming: 'info',
  Live: 'info',
  'In review': 'warning',
  Pending: 'warning',
  SUBMITTED: 'warning',
  CHANGES_REQUESTED: 'warning',
  UNDER_REVIEW: 'warning',
  Unverified: 'warning',
  Draft: 'muted',
  DRAFT: 'muted',
  Inactive: 'muted',
  Failed: 'danger',
  Refunded: 'danger',
  Blocked: 'danger',
  REJECTED: 'danger',
  SUSPENDED: 'danger',
};

export default function Badge({ children, tone }) {
  return <span className={`badge badge-${tone || TONES[children] || 'muted'}`}>{children}</span>;
}
