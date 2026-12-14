import ResourcePage from '../../components/common/ResourcePage.jsx';
import Badge from '../../components/common/Badge.jsx';
import { payments } from '../../data/mock.js';

export default function Payments() {
  return (
    <ResourcePage
      title="Bookings & Payments" subtitle="Course enrolments, webinar registrations, class bookings and product orders."
      rows={payments} tabs={['Paid', 'Pending', 'Failed', 'Refunded']}
      columns={[
        { key: 'id', header: 'Transaction' },
        { key: 'user', header: 'User' },
        { key: 'item', header: 'Item', render: (r) => <span className="cell-title">{r.item}</span> },
        { key: 'type', header: 'Type' },
        { key: 'amount', header: 'Amount' },
        { key: 'date', header: 'Date' },
        { key: 'status', header: 'Status', render: (r) => <Badge>{r.status}</Badge> },
      ]}
    />
  );
}
