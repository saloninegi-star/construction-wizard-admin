import LmsListPage from '../../components/common/LmsListPage.jsx';
import Badge from '../../components/common/Badge.jsx';
import { listPhysicalClasses } from '../../services/lmsService.js';

const columns = [
  { key: 'title', header: 'Physical Class', render: (r) => <span className="cell-title">{r.title || r.name || r.id}</span> },
  { key: 'subjectTopic', header: 'Topic', render: (r) => r.subjectTopic || r.classFormat || '—' },
  { key: 'language', header: 'Language', render: (r) => r.instructionLanguage || '—' },
  { key: 'pricingModel', header: 'Pricing', render: (r) => r.pricingModel || '—' },
  {
    key: 'seatFeeMinor',
    header: 'Seat Fee',
    render: (r) => (r.seatFeeMinor !== undefined ? r.seatFeeMinor : '—'),
  },
  { key: 'status', header: 'Status', render: (r) => (r.status ? <Badge>{r.status}</Badge> : '—') },
];

export default function Classes() {
  return (
    <LmsListPage
      title="Physical Classes"
      subtitle="View on-site workshops and safety training batches."
      fetcher={listPhysicalClasses}
      columns={columns}
      detailTitle="Physical Class Detail"
      emptyMessage="No physical classes found."
    />
  );
}
