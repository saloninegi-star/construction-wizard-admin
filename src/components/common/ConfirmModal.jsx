import { useEffect } from 'react';
import { LogOut } from 'lucide-react';
import Button from './Button.jsx';

export default function ConfirmModal({
  open,
  title = 'Are you sure?',
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmVariant = 'primary',
  loading = false,
  icon: Icon = LogOut,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && !loading && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={() => !loading && onCancel()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={(e) => e.stopPropagation()}>
        <span className="modal-icon"><Icon size={22} /></span>
        <h3 id="modal-title">{title}</h3>
        {message && <p className="modal-msg">{message}</p>}
        <div className="modal-actions">
          <Button variant="ghost" onClick={onCancel} disabled={loading}>{cancelText}</Button>
          <Button variant={confirmVariant} onClick={onConfirm} loading={loading}>{confirmText}</Button>
        </div>
      </div>
    </div>
  );
}