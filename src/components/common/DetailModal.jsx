import { useEffect } from 'react';
import { X } from 'lucide-react';
import Button from './Button.jsx';

function formatValue(val) {
  if (val === null || val === undefined || val === '') return '—';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (Array.isArray(val)) {
    if (val.length === 0) return '—';
    return val.map((item) => (typeof item === 'object' ? JSON.stringify(item) : String(item))).join(', ');
  }
  if (typeof val === 'object') return JSON.stringify(val, null, 2);
  return String(val);
}

export default function DetailModal({ open, title, data, loading, error, onClose, footer }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const entries = data && typeof data === 'object' ? Object.entries(data) : [];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal modal-wide modal-scroll"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h3 id="detail-modal-title">{title}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {loading && <p className="empty">Loading details…</p>}
        {!loading && error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}
        {!loading && !error && entries.length === 0 && (
          <p className="empty">No detail data available.</p>
        )}
        {!loading && !error && entries.length > 0 && (
          <dl className="detail-grid">
            {entries.map(([key, value]) => (
              <div key={key} className="detail-row">
                <dt>{key}</dt>
                <dd>
                  {typeof value === 'object' && value !== null && !Array.isArray(value) ? (
                    <pre className="detail-pre">{formatValue(value)}</pre>
                  ) : (
                    formatValue(value)
                  )}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <div className="modal-actions">
          {footer}
          <Button type="button" variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
