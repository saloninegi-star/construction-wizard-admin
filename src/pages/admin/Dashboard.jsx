import { PlayCircle, Video, MapPin, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatCard from '../../components/dashboard/StatCard.jsx';
import Card from '../../components/common/Card.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import Badge from '../../components/common/Badge.jsx';
import { stats, courses, payments } from '../../data/mock.js';

const shortcuts = [
  { to: '/admin/courses', label: 'Pre-recorded Courses', note: 'On-demand modules', icon: PlayCircle, hot: true },
  { to: '/admin/webinars', label: 'Live Webinars', note: 'Scheduled broadcasts', icon: Video },
  { to: '/admin/classes', label: 'Physical Classes', note: 'On-site workshops', icon: MapPin },
  { to: '/admin/products', label: 'Educational Products', note: 'Kits & digital tools', icon: Package },
];

export default function Dashboard() {
  return (
    <>
      <div className="page-head">
        <div><h1>Admin Dashboard</h1><p className="page-sub">Manage educational content and learner engagement.</p></div>
      </div>

      <div className="stat-grid">{stats.map((s) => <StatCard key={s.label} {...s} />)}</div>

      <div className="shortcut-grid">
        {shortcuts.map(({ to, label, note, icon: Icon, hot }) => (
          <Link key={to} to={to} className={hot ? 'shortcut hot' : 'shortcut'}>
            <span className="shortcut-icon"><Icon size={20} /></span>
            <strong>{label}</strong>
            <span>{note}</span>
          </Link>
        ))}
      </div>

      <div className="two-col">
        <Card title="Awaiting review" action={<Link className="link-btn" to="/admin/courses">View all</Link>}>
          <DataTable
            rows={courses.filter((c) => c.status !== 'Published')}
            columns={[
              { key: 'title', header: 'Course', render: (r) => <span className="cell-title">{r.title}</span> },
              { key: 'creator', header: 'Creator' },
              { key: 'status', header: 'Status', render: (r) => <Badge>{r.status}</Badge> },
            ]}
          />
        </Card>
        <Card title="Recent payments" action={<Link className="link-btn" to="/admin/payments">View all</Link>}>
          <DataTable
            rows={payments.slice(0, 4)}
            columns={[
              { key: 'user', header: 'User' },
              { key: 'amount', header: 'Amount' },
              { key: 'status', header: 'Status', render: (r) => <Badge>{r.status}</Badge> },
            ]}
          />
        </Card>
      </div>
    </>
  );
}
