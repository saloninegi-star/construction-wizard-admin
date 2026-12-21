import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  PlayCircle,
  Video,
  MapPin,
  Package,
  Layers,
  CreditCard,
  Wallet,
  GlobeLock,
  Bell,
  FileText,
  Settings,
} from 'lucide-react';
import Logo from '../common/Logo.jsx';

const groups = [
  {
    title: 'Overview',
    links: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/admin/users', label: 'Users', icon: Users },
      { to: '/admin/mentor-applications', label: 'Mentor Onboarding', icon: UserCheck },
    ],
  },
  {
    title: 'Content',
    links: [
      { to: '/admin/courses', label: 'Pre-recorded Courses', icon: PlayCircle },
      { to: '/admin/webinars', label: 'Live Webinars', icon: Video },
      { to: '/admin/classes', label: 'Physical Classes', icon: MapPin },
      { to: '/admin/products', label: 'Educational Products', icon: Package },
      { to: '/admin/categories', label: 'Categories', icon: Layers },
    ],
  },
  {
    title: 'Business',
    links: [
      { to: '/admin/payments', label: 'Bookings & Payments', icon: CreditCard },
      { to: '/admin/withdrawals', label: 'Withdrawals', icon: Wallet },
      { to: '/admin/blocked-countries', label: 'Blocked Countries', icon: GlobeLock },
      { to: '/admin/notification-catalog', label: 'Notification Catalog', icon: Bell },
      { to: '/admin/audit-logs', label: 'Audit Logs', icon: FileText },
      { to: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-brand"><Logo size={38} light /></div>
        <nav>
          {groups.map((g) => (
            <div key={g.title} className="nav-group">
              <span className="nav-title">{g.title}</span>
              {g.links.map(({ to, label, icon: Icon, end }) => (
                <NavLink key={to} to={to} end={end} onClick={onClose} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                  <Icon size={18} /> {label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </aside>
      {open && <div className="scrim" onClick={onClose} />}
    </>
  );
}
