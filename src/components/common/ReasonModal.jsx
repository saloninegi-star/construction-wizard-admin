import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import Button from './Button.jsx';

export default function ReasonModal({
  open,
  title,
  description,
  label = 'Reason',
  placeholder = 'Enter reason…',
  confirmText = 'Confirm',
  confirmVariant = 'primary',
  defaultReason = '',
  required = true,
  loading = false,
  onConfirm,
  onCancel,
}) {
  const [reason, setReason] = useState(defaultReason);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setReason(defaultReason);
      setError('');
    }
  }, [open, defaultReason]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && !loading && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  const submit = (e) => {
    e.preventDefault();
    const trimmed = reason.trim();
    if (required && !trimmed) {
      setError('Reason is required.');
      return;
    }
    setError('');
    onConfirm(trimmed);
  };

  return (
    <div className="modal-overlay" onClick={() => !loading && onCancel()}>
      <div
        className="modal modal-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reason-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h3 id="reason-modal-title">{title}</h3>
          <button
            type="button"
            className="icon-btn"
            onClick={onCancel}
            disabled={loading}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        {description && <p className="modal-desc">{description}</p>}
        <form onSubmit={submit} className="auth-form" style={{ width: '100%' }}>
          <label className="field">
            <span className="field-label">{label}</span>
            <textarea
              className="field-textarea"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={placeholder}
              required={required}
            />
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="modal-actions">
            <Button type="button" variant="ghost" onClick={onCancel} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" variant={confirmVariant} loading={loading}>
              {confirmText}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
