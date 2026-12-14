import { useCallback, useEffect, useState } from 'react';
import {
  Eye,
  Download,
  CheckCircle,
  MessageSquareWarning,
  XCircle,
  PauseCircle,
  RotateCcw,
  RefreshCw,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Input from '../../components/common/Input.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import ReasonModal from '../../components/common/ReasonModal.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import {
  listMentorApplications,
  getMentorApplicationDetail,
  downloadMentorDocument,
  approveMentorApplication,
  requestMentorApplicationChanges,
  rejectMentorApplication,
  suspendMentorApplication,
  reinstateMentorApplication,
} from '../../services/mentorApplicationService.js';

const PAGE_SIZE = 20;

// TODO: Confirm full backend status enum values for mentor applications (SUBMITTED is from the Postman collection query param).
const STATUS_FILTERS = [
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: '', label: 'All' },
  { value: 'CHANGES_REQUESTED', label: 'Changes Requested' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'SUSPENDED', label: 'Suspended' },
];

const EMPTY_ITEM = () => ({ section: 'DOCUMENTS', fieldKey: 'GOVT_ID', comment: '' });

function formatField(val) {
  if (val === null || val === undefined || val === '') return '—';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (Array.isArray(val)) return val.length ? JSON.stringify(val, null, 2) : '—';
  if (typeof val === 'object') return JSON.stringify(val, null, 2);
  return String(val);
}

function RequestChangesModal({ open, application, loading, onSubmit, onCancel }) {
  const [reason, setReason] = useState('');
  const [items, setItems] = useState([EMPTY_ITEM()]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setReason('');
      setItems([EMPTY_ITEM()]);
      setError('');
    }
  }, [open]);

  if (!open) return null;

  const updateItem = (idx, field, value) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [field]: value } : it)));
  };

  const addItem = () => setItems((prev) => [...prev, { section: '', fieldKey: '', comment: '' }]);
  const removeItem = (idx) => setItems((prev) => prev.filter((_, i) => i !== idx));

  const submit = (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('Overall reason is required.');
      return;
    }
    const cleaned = items.map((it) => ({
      section: it.section.trim(),
      fieldKey: it.fieldKey.trim(),
      comment: it.comment.trim(),
    }));
    if (cleaned.length === 0 || cleaned.some((it) => !it.section || !it.fieldKey || !it.comment)) {
      setError('Each change item requires section, fieldKey, and comment.');
      return;
    }
    setError('');
    onSubmit({ reason: reason.trim(), items: cleaned });
  };

  return (
    <div className="modal-overlay" onClick={() => !loading && onCancel()}>
      <div
        className="modal modal-wide modal-scroll"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rc-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h3 id="rc-modal-title">Request Changes ({application?.id})</h3>
          <button type="button" className="icon-btn" onClick={onCancel} disabled={loading} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submit} className="auth-form">
          <label className="field">
            <span className="field-label">Reason</span>
            <textarea
              className="field-textarea"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Please upload a clearer government ID"
              required
            />
          </label>

          <div className="row-between">
            <span className="field-label">Change items</span>
            <Button type="button" variant="ghost" size="sm" onClick={addItem}>
              <Plus size={14} /> Add item
            </Button>
          </div>

          {items.map((item, idx) => (
            <div key={idx} className="change-item-card">
              <div className="change-item-grid">
                <Input
                  id={`rc-section-${idx}`}
                  label="Section"
                  value={item.section}
                  onChange={(e) => updateItem(idx, 'section', e.target.value)}
                  placeholder="DOCUMENTS"
                  required
                />
                <Input
                  id={`rc-field-${idx}`}
                  label="Field key"
                  value={item.fieldKey}
                  onChange={(e) => updateItem(idx, 'fieldKey', e.target.value)}
                  placeholder="GOVT_ID"
                  required
                />
              </div>
              <Input
                id={`rc-comment-${idx}`}
                label="Comment"
                value={item.comment}
                onChange={(e) => updateItem(idx, 'comment', e.target.value)}
                placeholder="Photo is blurry"
                required
              />
              {items.length > 1 && (
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button type="button" variant="ghost" size="sm" onClick={() => removeItem(idx)}>
                    <Trash2 size={14} /> Remove
                  </Button>
                </div>
              )}
            </div>
          ))}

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
              Send request
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

const REASON_ACTION_CONFIG = {
  approve: {
    title: 'Approve Mentor Application',
    placeholder: 'Verified credentials and identity',
    confirmText: 'Approve',
    variant: 'primary',
    fn: approveMentorApplication,
    successMsg: 'Mentor application approved.',
  },
  reject: {
    title: 'Reject Mentor Application',
    placeholder: 'Does not meet minimum qualification criteria',
    confirmText: 'Reject',
    variant: 'danger',
    fn: rejectMentorApplication,
    successMsg: 'Mentor application rejected.',
  },
  suspend: {
    title: 'Suspend Mentor',
    placeholder: 'Account under compliance review',
    confirmText: 'Suspend',
    variant: 'danger',
    fn: suspendMentorApplication,
    successMsg: 'Mentor suspended.',
  },
  reinstate: {
    title: 'Reinstate Mentor',
    placeholder: 'Compliance review cleared',
    confirmText: 'Reinstate',
    variant: 'primary',
    fn: reinstateMentorApplication,
    successMsg: 'Mentor reinstated.',
  },
};

export default function MentorApplications() {
  const toast = useToast();

  const [status, setStatus] = useState('SUBMITTED');
  const [page, setPage] = useState(0);
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ totalElements: 0, totalPages: 0, page: 0, size: PAGE_SIZE });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Application detail modal
  const [detailAppId, setDetailAppId] = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [downloadingDocId, setDownloadingDocId] = useState(null);

  // Action modals
  const [reasonAction, setReasonAction] = useState(null); // { type, app }
  const [changesTarget, setChangesTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await listMentorApplications({ status, page, size: PAGE_SIZE });
      setRows(result.content);
      setMeta({
        totalElements: result.totalElements,
        totalPages: result.totalPages,
        page: result.page,
        size: result.size,
      });
    } catch (err) {
      setError(err.message || 'Failed to load mentor applications.');
      toast.error(err.message || 'Failed to load mentor applications.');
    } finally {
      setLoading(false);
    }
  }, [status, page, toast]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const openDetail = async (row) => {
    setDetailAppId(row.id);
    setDetailData(null);
    setDetailError('');
    setDetailLoading(true);
    try {
      const data = await getMentorApplicationDetail(row.id);
      setDetailData(data);
    } catch (err) {
      setDetailError(err.message || 'Failed to load application detail.');
      toast.error(err.message || 'Failed to load application detail.');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDownloadDocument = async (applicationId, doc) => {
    setDownloadingDocId(doc.id);
    try {
      const { blob, filename } = await downloadMentorDocument(applicationId, doc.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || doc.fileName || doc.name || `document-${doc.id}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success('Document downloaded.');
    } catch (err) {
      toast.error(err.message || 'Failed to download document.');
    } finally {
      setDownloadingDocId(null);
    }
  };

  const handleReasonConfirm = async (reason) => {
    if (!reasonAction) return;
    const cfg = REASON_ACTION_CONFIG[reasonAction.type];
    setActionLoading(true);
    try {
      await cfg.fn(reasonAction.app.id, { reason });
      toast.success(cfg.successMsg);
      const affectedId = reasonAction.app.id;
      setReasonAction(null);
      fetchApplications();
      if (detailAppId === affectedId) {
        openDetail({ id: affectedId });
      }
    } catch (err) {
      toast.error(err.message || 'Action failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRequestChanges = async (payload) => {
    if (!changesTarget) return;
    setActionLoading(true);
    try {
      await requestMentorApplicationChanges(changesTarget.id, payload);
      toast.success('Change request sent.');
      const affectedId = changesTarget.id;
      setChangesTarget(null);
      fetchApplications();
      if (detailAppId === affectedId) {
        openDetail({ id: affectedId });
      }
    } catch (err) {
      toast.error(err.message || 'Failed to request changes.');
    } finally {
      setActionLoading(false);
    }
  };

  // TODO: Confirm exact response field names on mentor application list items once verified against a live response.
  const columns = [
    {
      key: 'id',
      header: 'Application',
      render: (r) => (
        <div>
          <span className="cell-title">
            {r.fullName || r.applicantName || r.name || r.email || `Application #${r.id}`}
          </span>
          <small style={{ color: 'var(--color-muted)' }}>ID: {r.id}</small>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (r) => r.email || r.applicantEmail || '—',
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (r.status ? <Badge>{r.status}</Badge> : '—'),
    },
    {
      key: 'submittedAt',
      header: 'Submitted / Updated',
      render: (r) => r.submittedAt || r.updatedAt || r.createdAt || '—',
    },
    {
      key: 'actions',
      header: 'Review Actions',
      render: (r) => (
        <div className="row-actions">
          <Button type="button" variant="ghost" size="sm" onClick={() => openDetail(r)}>
            <Eye size={14} /> Review
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setReasonAction({ type: 'approve', app: r })}
          >
            <CheckCircle size={14} /> Approve
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setChangesTarget(r)}
          >
            <MessageSquareWarning size={14} /> Changes
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={() => setReasonAction({ type: 'reject', app: r })}
          >
            <XCircle size={14} /> Reject
          </Button>
        </div>
      ),
    },
  ];

  const detailEntries =
    detailData && typeof detailData === 'object'
      ? Object.entries(detailData).filter(([k]) => k !== 'documents')
      : [];
  const documents = Array.isArray(detailData?.documents) ? detailData.documents : [];

  const activeReasonCfg = reasonAction ? REASON_ACTION_CONFIG[reasonAction.type] : null;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Mentor Onboarding</h1>
          <p className="page-sub">Review mentor applications, inspect documents, and manage approvals.</p>
        </div>
        <Button type="button" variant="ghost" onClick={fetchApplications} disabled={loading}>
          <RefreshCw size={16} /> Refresh
        </Button>
      </div>

      <Card>
        <div className="toolbar">
          <div className="pills" role="tablist">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value || 'ALL'}
                type="button"
                role="tab"
                aria-selected={status === f.value}
                className={status === f.value ? 'pill active' : 'pill'}
                onClick={() => {
                  setPage(0);
                  setStatus(f.value);
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
            <Button type="button" variant="ghost" size="sm" onClick={fetchApplications}>
              Retry
            </Button>
          </div>
        )}

        {loading ? (
          <p className="empty">Loading mentor applications…</p>
        ) : rows.length > 0 ? (
          <>
            <DataTable columns={columns} rows={rows} />
            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              totalElements={meta.totalElements}
              size={meta.size}
              onPageChange={setPage}
              disabled={loading}
            />
          </>
        ) : (
          <p className="empty">No mentor applications found for this filter.</p>
        )}
      </Card>

      {/* Detail & Documents Modal */}
      {detailAppId !== null && (
        <div className="modal-overlay" onClick={() => setDetailAppId(null)}>
          <div
            className="modal modal-wide modal-scroll"
            role="dialog"
            aria-modal="true"
            aria-labelledby="app-detail-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-head">
              <h3 id="app-detail-title">Application Detail ({detailAppId})</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setDetailAppId(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {detailLoading && <p className="empty">Loading application details…</p>}
            {!detailLoading && detailError && (
              <div className="alert alert-error" role="alert">
                {detailError}
              </div>
            )}

            {!detailLoading && !detailError && detailData && (
              <>
                <dl className="detail-grid">
                  {detailEntries.map(([key, value]) => (
                    <div key={key} className="detail-row">
                      <dt>{key}</dt>
                      <dd>
                        {typeof value === 'object' && value !== null ? (
                          <pre className="detail-pre">{formatField(value)}</pre>
                        ) : (
                          formatField(value)
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
                  <h4>Documents ({documents.length})</h4>
                  {documents.length === 0 ? (
                    <p className="modal-desc">No documents attached.</p>
                  ) : (
                    <div className="doc-list">
                      {documents.map((doc) => (
                        <div key={doc.id} className="doc-item">
                          <div>
                            <strong>{doc.documentType || doc.type || doc.fileName || doc.name || `Document #${doc.id}`}</strong>
                            <div style={{ color: 'var(--color-muted)', fontSize: '.8rem' }}>
                              ID: {doc.id}
                              {doc.fileName ? ` • ${doc.fileName}` : ''}
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            loading={downloadingDocId === doc.id}
                            onClick={() => handleDownloadDocument(detailAppId, doc)}
                          >
                            <Download size={14} /> Download
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="row-actions" style={{ marginTop: 12 }}>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setReasonAction({ type: 'approve', app: { id: detailAppId } })}
                  >
                    <CheckCircle size={14} /> Approve
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setChangesTarget({ id: detailAppId })}
                  >
                    <MessageSquareWarning size={14} /> Request Changes
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => setReasonAction({ type: 'reject', app: { id: detailAppId } })}
                  >
                    <XCircle size={14} /> Reject
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => setReasonAction({ type: 'suspend', app: { id: detailAppId } })}
                  >
                    <PauseCircle size={14} /> Suspend
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setReasonAction({ type: 'reinstate', app: { id: detailAppId } })}
                  >
                    <RotateCcw size={14} /> Reinstate
                  </Button>
                </div>
              </>
            )}

            <div className="modal-actions">
              <Button type="button" variant="ghost" onClick={() => setDetailAppId(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {activeReasonCfg && (
        <ReasonModal
          open={!!reasonAction}
          title={`${activeReasonCfg.title} (${reasonAction.app.id})`}
          label="Reason"
          placeholder={activeReasonCfg.placeholder}
          confirmText={activeReasonCfg.confirmText}
          confirmVariant={activeReasonCfg.variant}
          loading={actionLoading}
          onConfirm={handleReasonConfirm}
          onCancel={() => setReasonAction(null)}
        />
      )}

      <RequestChangesModal
        open={!!changesTarget}
        application={changesTarget}
        loading={actionLoading}
        onSubmit={handleRequestChanges}
        onCancel={() => setChangesTarget(null)}
      />
    </>
  );
}
