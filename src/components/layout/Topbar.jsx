import { useState } from 'react';
import { Menu, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import ConfirmModal from '../common/ConfirmModal.jsx';

export default function Topbar({ onMenu }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showConfirm, setShowConfirm] = useState(false);

  const confirmLogout = () => {
    setShowConfirm(false);
    logout();
    navigate('/');
  };

  return (
    <>
      <header className="topbar">
        <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Open menu"><Menu size={20} /></button>
        <div className="topbar-right">
          <div className="avatar">{user?.name?.[0]?.toUpperCase() || 'A'}</div>
          <div className="who">
            <strong>{user?.name}</strong>
            <span>{user?.role}</span>
          </div>
          <button className="icon-btn" onClick={() => setShowConfirm(true)} aria-label="Sign out" title="Sign out">
            <LogOut size={18} />
          </button>
        </div>
      </header>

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