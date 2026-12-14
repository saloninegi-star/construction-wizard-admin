import ResourcePage from '../../components/common/ResourcePage.jsx';
import Badge from '../../components/common/Badge.jsx';
import { classes } from '../../data/mock.js';

export default function Classes() {
  return (
    <ResourcePage
      title="Physical Classes" subtitle="On-site workshops and safety training batches."
      addLabel="Add class" rows={classes} tabs={['Draft', 'Upcoming', 'Completed']}
      columns={[
        { key: 'title', header: 'Class', render: (r) => <span className="cell-title">{r.title}</span> },
        { key: 'trainer', header: 'Trainer' },
        { key: 'venue', header: 'Venue' },
        { key: 'date', header: 'Date' },
        { key: 'seats', header: 'Seats filled' },
        { key: 'status', header: 'Status', render: (r) => <Badge>{r.status}</Badge> },
      ]}
    />
  );
}
