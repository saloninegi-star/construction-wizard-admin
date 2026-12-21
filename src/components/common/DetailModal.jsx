import { useEffect } from 'react';
import { X } from 'lucide-react';
import Button from './Button.jsx';

const ID_KEY_RE = /(^id$|[_-]?id$|^.*Id$|^.*By$)/i;

function sanitizeData(val) {
  if (Array.isArray(val)) return val.map(sanitizeData);
  if (val && typeof val === 'object') {
    return Object.fromEntries(
      Object.entries(val)
        .filter(([key]) => !ID_KEY_RE.test(key))
        .map(([key, value]) => [key, sanitizeData(value)])
    );
  }
  return val;
}

function humanizeLabel(key) {
  return String(key || '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatValue(key, val) {
  if (val === null || val === undefined || val === '') return '—';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (typeof val === 'string' && /(At|Date)$/.test(key)) {
    const d = new Date(val);
    if (!Number.isNaN(d.getTime())) {
      return new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(d);
    }
  }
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

  const cleaned = data && typeof data === 'object' ? sanitizeData(data) : null;
  const entries = cleaned ? Object.entries(cleaned) : [];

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
                <dt>{humanizeLabel(key)}</dt>
                <dd>
                  {typeof value === 'object' && value !== null && !Array.isArray(value) ? (
                    <pre className="detail-pre">{formatValue(key, value)}</pre>
                  ) : (
                    formatValue(key, value)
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
