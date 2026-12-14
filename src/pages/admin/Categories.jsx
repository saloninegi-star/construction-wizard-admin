import ResourcePage from '../../components/common/ResourcePage.jsx';
import Badge from '../../components/common/Badge.jsx';
import { categories } from '../../data/mock.js';

export default function Categories() {
  return (
    <ResourcePage
      title="Categories" subtitle="Industry tracks that content is published under."
      addLabel="Add category" rows={categories} tabs={['Active', 'Inactive']}
      columns={[
        { key: 'name', header: 'Category', render: (r) => <span className="cell-title">{r.name}</span> },
        { key: 'desc', header: 'Description' },
        { key: 'items', header: 'Items' },
        { key: 'status', header: 'Status', render: (r) => <Badge>{r.status}</Badge> },
      ]}
    />
  );
}
