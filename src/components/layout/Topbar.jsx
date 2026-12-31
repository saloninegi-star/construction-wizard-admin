import { Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Topbar({ onMenu }) {
  const { user } = useAuth();

  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Open menu"><Menu size={20} /></button>
      <div className="topbar-right">
        <div className="avatar">{user?.name?.[0]?.toUpperCase() || 'A'}</div>
        <div className="who">
          <strong>{user?.name}</strong>
          <span>{user?.role}</span>
        </div>
      </div>
    </header>
  );
}