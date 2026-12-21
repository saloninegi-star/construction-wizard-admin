import LmsListPage from '../../components/common/LmsListPage.jsx';
import Badge from '../../components/common/Badge.jsx';
import { listTransactions } from '../../services/lmsService.js';

// TODO: Confirm exact response field keys from GET /api/v1/admin/lms/transactions once sample payload is available.
const columns = [
  { key: 'item', header: 'Item', render: (r) => <span className="cell-title">{r.itemTitle || r.itemName || r.item || r.type || 'Transaction'}</span> },
  { key: 'user', header: 'User', render: (r) => r.userName || r.userEmail || r.user || '—' },
  { key: 'amount', header: 'Amount', render: (r) => r.amount ?? r.totalAmount ?? '—' },
  { key: 'createdAt', header: 'Date', render: (r) => r.createdAt || r.paidAt || r.date || '—' },
  { key: 'status', header: 'Status', render: (r) => (r.status ? <Badge>{r.status}</Badge> : '—') },
];

export default function Payments() {
  return (
    <LmsListPage
      title="Bookings & Payments"
      subtitle="View LMS transactions, enrolments, and bookings."
      fetcher={listTransactions}
      columns={columns}
      detailTitle="Transaction Detail"
      emptyMessage="No transactions found."
    />
  );
}
