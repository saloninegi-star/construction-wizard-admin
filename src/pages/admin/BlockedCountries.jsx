import { useEffect, useMemo, useState } from 'react';
import { Edit2, Eye, Plus, RefreshCw, Search, Trash2, X } from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import Button from '../../components/common/Button.jsx';
import Input from '../../components/common/Input.jsx';
import DetailModal from '../../components/common/DetailModal.jsx';
import ConfirmModal from '../../components/common/ConfirmModal.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAsyncQuery } from '../../hooks/useAsyncQuery.js';
import {
  deleteBlockedCountry,
  listBlockedCountries,
  upsertBlockedCountry,
} from '../../services/blockedCountryService.js';

const getCode = (row) => row?.countryCode || row?.code || row?.country || row?.id || '';

function UpsertCountryModal({ open, initialRow, loading, onSubmit, onCancel }) {
  const [countryCode, setCountryCode] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const isEdit = !!initialRow;

  useEffect(() => {
    if (open) {
      setCountryCode(getCode(initialRow));
      setReason(initialRow?.reason || '');
      setError('');
    }
  }, [open, initialRow]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && !loading && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  const submit = (e) => {
    e.preventDefault();
    const code = countryCode.trim().toUpperCase();
    const trimmedReason = reason.trim();
    if (!/^[A-Z]{2}$/.test(code)) {
      setError('Country code must be a 2-letter ISO code (e.g. US).');
      return;
    }
    if (!trimmedReason) {
      setError('Reason is required.');
      return;
    }
    setError('');
    onSubmit({ countryCode: code, reason: trimmedReason });
  };

  return (
    <div className="modal-overlay" onClick={() => !loading && onCancel()}>
      <div
        className="modal modal-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bc-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h3 id="bc-modal-title">{isEdit ? `Update Blocked Country (${getCode(initialRow)})` : 'Block Country'}</h3>
          <button type="button" className="icon-btn" onClick={onCancel} disabled={loading} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submit} className="auth-form">
          <Input
            id="bc-code"
            label="Country code (ISO-2)"
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value.toUpperCase())}
            placeholder="US"
            maxLength={2}
            disabled={isEdit}
            required
          />
          <label className="field">
            <span className="field-label">Reason</span>
            <textarea
              className="field-textarea"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Compliance restriction"
              required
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
            <Button type="submit" loading={loading}>
              {isEdit ? 'Save changes' : 'Block country'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function BlockedCountries() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [selectedRow, setSelectedRow] = useState(null);
  const [upsertModal, setUpsertModal] = useState({ open: false, row: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const { data, loading, error, reload } = useAsyncQuery(listBlockedCountries, {
    errorMessage: 'Failed to load blocked countries.',
  });

  const rows = useMemo(() => (Array.isArray(data) ? data : []), [data]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }, [rows, search]);

  const handleUpsert = async ({ countryCode, reason }) => {
    setActionLoading(true);
    try {
      await upsertBlockedCountry(countryCode, { reason });
      toast.success(`Blocked country ${countryCode} saved.`);
      setUpsertModal({ open: false, row: null });
      reload();
    } catch (err) {
      toast.error(err.message || 'Failed to save blocked country.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    const code = getCode(deleteTarget);
    if (!code) return;
    setActionLoading(true);
    try {
      await deleteBlockedCountry(code);
      toast.success(`Removed block for ${code}.`);
      setDeleteTarget(null);
      reload();
    } catch (err) {
      toast.error(err.message || 'Failed to remove blocked country.');
    } finally {
      setActionLoading(false);
    }
  };

  // TODO: Confirm exact response field keys from GET /api/v1/admin/blocked-countries once sample payload is available.
  const columns = [
    {
      key: 'countryCode',
      header: 'Country Code',
      render: (r) => <span className="cell-title">{getCode(r) || '—'}</span>,
    },
    {
      key: 'reason',
      header: 'Reason',
      render: (r) => r.reason || '—',
    },
    {
      key: 'updatedAt',
      header: 'Updated / Created',
      render: (r) => r.updatedAt || r.createdAt || '—',
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="row-actions">
          <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedRow(r)}>
            <Eye size={14} /> View
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setUpsertModal({ open: true, row: r })}
          >
            <Edit2 size={14} /> Edit
          </Button>
          <Button type="button" variant="danger" size="sm" onClick={() => setDeleteTarget(r)}>
            <Trash2 size={14} /> Remove
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Blocked Countries</h1>
          <p className="page-sub">Manage country-level compliance access restrictions.</p>
        </div>
        <div className="row-actions">
          <Button type="button" variant="ghost" onClick={reload} disabled={loading}>
            <RefreshCw size={16} /> Refresh
          </Button>
          <Button type="button" onClick={() => setUpsertModal({ open: true, row: null })}>
            <Plus size={16} /> Block country
          </Button>
        </div>
      </div>

      <Card>
        <div className="toolbar">
          <div className="search">
            <Search size={16} />
            <input
              placeholder="Search countries…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
            <Button type="button" variant="ghost" size="sm" onClick={reload}>
              Retry
            </Button>
          </div>
        )}

        {loading ? (
          <p className="empty">Loading blocked countries…</p>
        ) : filteredRows.length > 0 ? (
          <DataTable columns={columns} rows={filteredRows} />
        ) : (
          <p className="empty">No blocked countries configured.</p>
        )}
      </Card>

      <DetailModal
        open={!!selectedRow}
        title={selectedRow ? `Blocked Country (${getCode(selectedRow)})` : 'Blocked Country'}
        data={selectedRow}
        loading={false}
        error=""
        onClose={() => setSelectedRow(null)}
      />

      <UpsertCountryModal
        open={upsertModal.open}
        initialRow={upsertModal.row}
        loading={actionLoading}
        onSubmit={handleUpsert}
        onCancel={() => setUpsertModal({ open: false, row: null })}
      />

      <ConfirmModal
        open={!!deleteTarget}
        title="Remove country block?"
        message={deleteTarget ? `Allow access from ${getCode(deleteTarget)} again?` : ''}
        confirmText="Remove"
        confirmVariant="danger"
        icon={Trash2}
        loading={actionLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
