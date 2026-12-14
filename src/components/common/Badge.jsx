const TONES = {
  Published: 'success', Completed: 'success', Active: 'success', Paid: 'success', Confirmed: 'success',
  Upcoming: 'info', Live: 'info', 'In review': 'warning', Pending: 'warning',
  Draft: 'muted', Inactive: 'muted', Failed: 'danger', Refunded: 'danger',
};
export default function Badge({ children }) {
  return <span className={`badge badge-${TONES[children] || 'muted'}`}>{children}</span>;
}
