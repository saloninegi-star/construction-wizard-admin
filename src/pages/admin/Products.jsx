import ResourcePage from '../../components/common/ResourcePage.jsx';
import Badge from '../../components/common/Badge.jsx';
import { products } from '../../data/mock.js';

export default function Products() {
  return (
    <ResourcePage
      title="Educational Products" subtitle="Physical kits and digital resources listed by creators."
      addLabel="Add product" rows={products} tabs={['Draft', 'In review', 'Published']}
      columns={[
        { key: 'title', header: 'Product', render: (r) => <span className="cell-title">{r.title}</span> },
        { key: 'type', header: 'Type' },
        { key: 'creator', header: 'Creator' },
        { key: 'price', header: 'Price' },
        { key: 'stock', header: 'Stock' },
        { key: 'status', header: 'Status', render: (r) => <Badge>{r.status}</Badge> },
      ]}
    />
  );
}
