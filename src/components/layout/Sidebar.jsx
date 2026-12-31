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
  LogOut,
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Logo from '../common/Logo.jsx';
import ConfirmModal from '../common/ConfirmModal.jsx';

const groups = [
  {
    title: 'Overview',
    links: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, iconColor: '#fdb24b', end: true },
      { to: '/admin/users', label: 'Users', icon: Users, iconColor: '#60a5fa' },
      { to: '/admin/mentor-applications', label: 'Mentor Onboarding', icon: UserCheck, iconColor: '#a78bfa' },
    ],
  },
  {
    title: 'Content',
    links: [
      { to: '/admin/courses', label: 'Pre-recorded Courses', icon: PlayCircle, iconColor: '#34d399' },
      { to: '/admin/webinars', label: 'Live Webinars', icon: Video, iconColor: '#f472b6' },
      { to: '/admin/classes', label: 'Physical Classes', icon: MapPin, iconColor: '#fb923c' },
      { to: '/admin/products', label: 'Educational Products', icon: Package, iconColor: '#facc15' },
      { to: '/admin/categories', label: 'Categories', icon: Layers, iconColor: '#22d3ee' },
    ],
  },
  {
    title: 'Business',
    links: [
      { to: '/admin/payments', label: 'Bookings & Payments', icon: CreditCard, iconColor: '#4ade80' },
      { to: '/admin/withdrawals', label: 'Withdrawals', icon: Wallet, iconColor: '#fbbf24' },
      { to: '/admin/blocked-countries', label: 'Blocked Countries', icon: GlobeLock, iconColor: '#fb7185' },
      { to: '/admin/notification-catalog', label: 'Notification Catalog', icon: Bell, iconColor: '#c084fc' },
      { to: '/admin/audit-logs', label: 'Audit Logs', icon: FileText, iconColor: '#67e8f9' },
      { to: '/admin/settings', label: 'Settings', icon: Settings, iconColor: '#cbd5e1' },
    ],
  },
];

export default function Sidebar({ open, onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [showConfirm, setShowConfirm] = useState(false);

  const confirmLogout = () => {
    setShowConfirm(false);
    logout();
    navigate('/');
  };

  return (
    <>
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-brand"><Logo size={38} light /></div>
        <nav>
          {groups.map((g) => (
            <div key={g.title} className="nav-group">
              <span className="nav-title">{g.title}</span>
              {g.links.map(({ to, label, icon: Icon, iconColor, end }) => (
                <NavLink key={to} to={to} end={end} onClick={onClose} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                  <Icon size={18} style={{ color: iconColor }} /> {label}
                </NavLink>
              ))}
            </div>
          ))}
          <button
            type="button"
            className="nav-link nav-action"
            onClick={() => {
              onClose?.();
              setShowConfirm(true);
            }}
          >
            <LogOut size={18} style={{ color: '#fb7185' }} /> Sign out
          </button>
        </nav>
      </aside>
      {open && <div className="scrim" onClick={onClose} />}
      <ConfirmModal
        open={showConfirm}
        title="Sign out?"
        message="You will need to log in again to access the admin panel."
        confirmText="Yes, sign out"
        cancelText="Stay logged in"
        onConfirm={confirmLogout}
        onCancel={() => setShowConfirm(false)}
      />
    </>
  );
}
