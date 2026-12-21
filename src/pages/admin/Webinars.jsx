import LmsListPage from '../../components/common/LmsListPage.jsx';
import Badge from '../../components/common/Badge.jsx';
import { listWebinars } from '../../services/lmsService.js';

const columns = [
  { key: 'title', header: 'Webinar', render: (r) => <span className="cell-title">{r.title || r.name || r.id}</span> },
  { key: 'language', header: 'Language', render: (r) => r.language || r.instructionLanguage || '—' },
  {
    key: 'enrolledCount',
    header: 'Enrolled / Max',
    render: (r) =>
      r.enrolledCount !== undefined || r.maxCapacity !== undefined
        ? `${r.enrolledCount ?? 0} / ${r.maxCapacity ?? '—'}`
        : '—',
  },
  { key: 'accessModel', header: 'Access', render: (r) => r.accessModel || '—' },
  {
    key: 'priceMinor',
    header: 'Price',
    render: (r) => (r.priceMinor !== undefined ? r.priceMinor : r.price ?? '—'),
  },
  { key: 'status', header: 'Status', render: (r) => (r.status ? <Badge>{r.status}</Badge> : '—') },
];

export default function Webinars() {
  return (
    <LmsListPage
      title="Live Webinars"
      subtitle="View scheduled interactive broadcasts and Q&A sessions."
      fetcher={listWebinars}
      columns={columns}
      detailTitle="Webinar Detail"
      emptyMessage="No webinars found."
    />
  );
}
