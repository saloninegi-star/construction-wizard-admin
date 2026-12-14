import ResourcePage from '../../components/common/ResourcePage.jsx';
import Badge from '../../components/common/Badge.jsx';
import { courses } from '../../data/mock.js';

export default function Courses() {
  return (
    <ResourcePage
      title="Pre-recorded Courses" subtitle="Review, publish and manage on-demand video courses."
      addLabel="Add course" rows={courses} tabs={['Draft', 'In review', 'Published']}
      columns={[
        { key: 'title', header: 'Course', render: (r) => <span className="cell-title">{r.title}</span> },
        { key: 'creator', header: 'Creator' },
        { key: 'category', header: 'Category' },
        { key: 'modules', header: 'Modules' },
        { key: 'enrolled', header: 'Enrolled' },
        { key: 'status', header: 'Status', render: (r) => <Badge>{r.status}</Badge> },
      ]}
    />
  );
}
