import LmsListPage from '../../components/common/LmsListPage.jsx';
import Badge from '../../components/common/Badge.jsx';
import { listCourses } from '../../services/lmsService.js';

const columns = [
  { key: 'title', header: 'Course', render: (r) => <span className="cell-title">{r.title || r.name || r.id}</span> },
  { key: 'category', header: 'Category', render: (r) => r.category || r.categoryName || '—' },
  { key: 'language', header: 'Language', render: (r) => r.instructionLanguage || r.language || '—' },
  { key: 'accessModel', header: 'Access', render: (r) => r.accessModel || '—' },
  {
    key: 'priceMinor',
    header: 'Price',
    render: (r) => (r.priceMinor !== undefined ? r.priceMinor : r.price ?? '—'),
  },
  { key: 'status', header: 'Status', render: (r) => (r.status ? <Badge>{r.status}</Badge> : '—') },
];

export default function Courses() {
  return (
    <LmsListPage
      title="Pre-recorded Courses"
      subtitle="View on-demand video courses from the LMS catalog."
      fetcher={listCourses}
      columns={columns}
      detailTitle="Course Detail"
      emptyMessage="No courses found."
    />
  );
}
