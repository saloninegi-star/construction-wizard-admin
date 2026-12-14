import ResourcePage from '../../components/common/ResourcePage.jsx';
import Badge from '../../components/common/Badge.jsx';
import { webinars } from '../../data/mock.js';

export default function Webinars() {
  return (
    <ResourcePage
      title="Live Webinars" subtitle="Scheduled interactive broadcasts and Q&A sessions."
      addLabel="Add webinar" rows={webinars} tabs={['Draft', 'Upcoming', 'Live', 'Completed']}
      columns={[
        { key: 'title', header: 'Webinar', render: (r) => <span className="cell-title">{r.title}</span> },
        { key: 'host', header: 'Host' },
        { key: 'date', header: 'Date & time' },
        { key: 'registered', header: 'Registered' },
        { key: 'status', header: 'Status', render: (r) => <Badge>{r.status}</Badge> },
      ]}
    />
  );
}
