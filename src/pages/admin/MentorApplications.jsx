import { useCallback, useEffect, useState } from 'react';
import {
  Eye,
  Download,
  CheckCircle,
  MessageSquareWarning,
  XCircle,
  FolderOpen,
  PauseCircle,
  RotateCcw,
  RefreshCw,
  X,
} from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import ReasonModal from '../../components/common/ReasonModal.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { usePaginatedQuery } from '../../hooks/usePaginatedQuery.js';
import {
  listMentorApplications,
  getMentorApplicationDetail,
  downloadMentorDocument,
  approveMentorApplication,
  requestMentorApplicationChanges,
  rejectMentorApplication,
  reopenMentorApplication,
  suspendMentorApplication,
  reinstateMentorApplication,
} from '../../services/mentorApplicationService.js';

const PAGE_SIZE = 20;

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: 'CHANGES_REQUESTED', label: 'Changes Requested' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'SUSPENDED', label: 'Suspended' },
];

const getAppId = (row) => row?.applicationId || row?.id;

function formatField(val) {
  if (val === null || val === undefined || val === '') return '—';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (Array.isArray(val)) return val.length ? JSON.stringify(val, null, 2) : '—';
  if (typeof val === 'object') return JSON.stringify(val, null, 2);
  return String(val);
}

function hideIdFields(val) {
  if (Array.isArray(val)) return val.map(hideIdFields);
  if (val && typeof val === 'object') {
    return Object.fromEntries(
      Object.entries(val)
        .filter(([key]) => !/(^id$|[_-]?id$|^.*Id$|^.*By$)/i.test(key))
        .map(([key, value]) => [key, hideIdFields(value)])
    );
  }
  return val;
}

function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function humanizeLabel(value) {
  return String(value || '')
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function DetailField({ label, value }) {
  if (value === null || value === undefined || value === '') return null;
  return (
    <div className="detail-field">
      <span>{label}</span>
      <strong>{typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value)}</strong>
    </div>
  );
}

function StructuredDetailSection({ title, children }) {
  return (
    <section className="detail-section">
      <h4>{title}</h4>
      {children}
    </section>
  );
}

const NOTES_ACTION_CONFIG = {
  approve: {
    title: 'Approve Mentor Application',
    placeholder: 'Approved',
    confirmText: 'Approve',
    variant: 'primary',
    fn: approveMentorApplication,
    successMsg: 'Mentor application approved.',
  },
  requestChanges: {
    title: 'Request Changes on Mentor Application',
    placeholder: 'Please update documents',
    confirmText: 'Request Changes',
    variant: 'primary',
    fn: requestMentorApplicationChanges,
    successMsg: 'Change request sent.',
  },
  reject: {
    title: 'Reject Mentor Application',
    placeholder: 'Rejected',
    confirmText: 'Reject',
    variant: 'danger',
    fn: rejectMentorApplication,
    successMsg: 'Mentor application rejected.',
  },
  reopen: {
    title: 'Reopen Mentor Application',
    placeholder: 'Reopened',
    confirmText: 'Reopen',
    variant: 'primary',
    fn: reopenMentorApplication,
    successMsg: 'Mentor application reopened.',
  },
  suspend: {
    title: 'Suspend Mentor Application',
    placeholder: 'Suspended',
    confirmText: 'Suspend',
    variant: 'danger',
    fn: suspendMentorApplication,
    successMsg: 'Mentor suspended.',
  },
  reinstate: {
    title: 'Reinstate Mentor Application',
    placeholder: 'Reinstated',
    confirmText: 'Reinstate',
    variant: 'primary',
    fn: reinstateMentorApplication,
    successMsg: 'Mentor reinstated.',
  },
};

export default function MentorApplications() {
  const toast = useToast();
  const [status, setStatus] = useState('');

  const fetcher = useCallback(
    ({ page, size }) => listMentorApplications({ status: status || undefined, page, size }),
    [status]
  );

  const {
    setPage,
    rows,
    meta,
    loading,
    error,
    reload: fetchApplications,
  } = usePaginatedQuery(fetcher, {
    pageSize: PAGE_SIZE,
    deps: [status],
    errorMessage: 'Failed to load mentor applications.',
  });

  // Application detail modal
  const [detailAppId, setDetailAppId] = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [downloadingDocId, setDownloadingDocId] = useState(null);

  // Action modal
  const [notesAction, setNotesAction] = useState(null); // { type, app }
  const [actionLoading, setActionLoading] = useState(false);

  const openDetail = async (row) => {
    const applicationId = getAppId(row);
    if (!applicationId) {
      setDetailAppId(null);
      setDetailError('Invalid mentor application ID.');
      return;
    }

    setDetailAppId(applicationId);
    setDetailData(null);
    setDetailError('');
    setDetailLoading(true);
    try {
      const data = await getMentorApplicationDetail(applicationId);
      if (data?.applicationId) setDetailAppId(data.applicationId);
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

  const handleNotesConfirm = async (notes) => {
    if (!notesAction) return;
    const targetId = getAppId(notesAction.app);
    if (!targetId) {
      toast.error('Invalid mentor application ID.');
      return;
    }
    const cfg = NOTES_ACTION_CONFIG[notesAction.type];
    setActionLoading(true);
    try {
      await cfg.fn(targetId, { notes });
      toast.success(cfg.successMsg);
      setNotesAction(null);
      fetchApplications();
      if (detailAppId === targetId) {
        openDetail({ applicationId: targetId });
      }
    } catch (err) {
      toast.error(err.message || 'Action failed.');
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
            {r.fullName || r.applicantName || r.name || r.email || 'Mentor Applicant'}
          </span>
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
      render: (r) => formatDateTime(r.submittedAt || r.updatedAt || r.createdAt),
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
            onClick={() => setNotesAction({ type: 'approve', app: r })}
          >
            <CheckCircle size={14} /> Approve
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setNotesAction({ type: 'requestChanges', app: r })}
          >
            <MessageSquareWarning size={14} /> Changes
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={() => setNotesAction({ type: 'reject', app: r })}
          >
            <XCircle size={14} /> Reject
          </Button>
        </div>
      ),
    },
  ];

  const detailEntries =
    detailData && typeof detailData === 'object'
      ? Object.entries(detailData).filter(([k]) =>
        !['documents', 'account', 'profile', 'identity', 'allowedActions', 'reviewItems', 'history', 'consents']
          .includes(k) &&
        !/(^id$|[_-]?id$|^.*Id$|^.*By$)/i.test(k)
      )
      : [];
  const documents = Array.isArray(detailData?.documents) ? detailData.documents : [];

  const activeNotesCfg = notesAction ? NOTES_ACTION_CONFIG[notesAction.type] : null;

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
              <h3 id="app-detail-title">Application Detail</h3>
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
                      <dt>{humanizeLabel(key)}</dt>
                      <dd>
                        {key.toLowerCase().includes('at') ? formatDateTime(value) : formatField(value)}
                      </dd>
                    </div>
                  ))}
                </dl>

                {Array.isArray(detailData.allowedActions) && detailData.allowedActions.length > 0 && (
                  <StructuredDetailSection title="Allowed Actions">
                    <div className="allowed-actions">
                      {detailData.allowedActions.map((action) => (
                        <Badge key={action}>{humanizeLabel(action)}</Badge>
                      ))}
                    </div>
                  </StructuredDetailSection>
                )}

                {detailData.account && (
                  <StructuredDetailSection title="Account">
                    <div className="detail-field-grid">
                      <DetailField label="Full Name" value={detailData.account.fullName} />
                      <DetailField label="Email" value={detailData.account.email} />
                      <DetailField label="Country" value={detailData.account.country} />
                      <DetailField label="Timezone" value={detailData.account.timezone} />
                      <DetailField label="Email Verified" value={detailData.account.emailVerified} />
                      <DetailField label="Phone Verified" value={detailData.account.phoneVerified} />
                      <DetailField label="Blocked" value={detailData.account.blocked} />
                      <DetailField label="Member Since" value={formatDateTime(detailData.account.createdAt)} />
                      <DetailField label="Last Login" value={formatDateTime(detailData.account.lastLoginAt)} />
                    </div>
                  </StructuredDetailSection>
                )}

                {detailData.profile && (
                  <StructuredDetailSection title="Mentor Profile">
                    <div className="detail-field-grid">
                      <DetailField label="Display Name" value={detailData.profile.displayName} />
                      <DetailField label="Headline" value={detailData.profile.headline} />
                      <DetailField label="Experience" value={detailData.profile.yearsOfExperience ? `${detailData.profile.yearsOfExperience} years` : null} />
                    </div>
                    {detailData.profile.bio && <p className="detail-bio">{detailData.profile.bio}</p>}
                    {Array.isArray(detailData.profile.expertise) && detailData.profile.expertise.length > 0 && (
                      <div className="tag-list">
                        {detailData.profile.expertise.map((item) => <Badge key={item}>{item}</Badge>)}
                      </div>
                    )}
                    {Array.isArray(detailData.profile.links) && detailData.profile.links.length > 0 && (
                      <div className="detail-links">
                        {detailData.profile.links.map((link) => (
                          <a key={link} href={link} target="_blank" rel="noreferrer">{link}</a>
                        ))}
                      </div>
                    )}
                    {Array.isArray(detailData.profile.experience) && detailData.profile.experience.length > 0 && (
                      <div className="detail-subsection">
                        <h5>Work Experience</h5>
                        {detailData.profile.experience.map((item, index) => (
                          <div className="detail-card" key={`${item.organization}-${item.title}-${index}`}>
                            <strong>{item.title}</strong>
                            <span>{item.organization}</span>
                            {item.startYear && <small>Since {item.startYear}</small>}
                            {item.description && <p>{item.description}</p>}
                          </div>
                        ))}
                      </div>
                    )}
                    {Array.isArray(detailData.profile.education) && detailData.profile.education.length > 0 && (
                      <div className="detail-subsection">
                        <h5>Education</h5>
                        {detailData.profile.education.map((item, index) => (
                          <div className="detail-card" key={`${item.institution}-${item.qualification}-${index}`}>
                            <strong>{item.qualification}</strong>
                            <span>{item.institution}</span>
                            {(item.startYear || item.endYear) && (
                              <small>{[item.startYear, item.endYear].filter(Boolean).join(' – ')}</small>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </StructuredDetailSection>
                )}

                {detailData.identity && (
                  <StructuredDetailSection title="Identity & Address">
                    <div className="detail-field-grid">
                      {Object.entries(detailData.identity).map(([key, value]) => (
                        <DetailField
                          key={key}
                          label={humanizeLabel(key)}
                          value={key.toLowerCase().includes('date') ? formatDateTime(value) : formatField(value)}
                        />
                      ))}
                    </div>
                  </StructuredDetailSection>
                )}

                <StructuredDetailSection title="Review Items">
                  {Array.isArray(detailData.reviewItems) && detailData.reviewItems.length > 0 ? (
                    <div className="detail-card-list">
                      {detailData.reviewItems.map((item, index) => (
                        <div className="detail-card" key={`${item.section}-${item.fieldKey}-${index}`}>
                          <strong>{humanizeLabel(item.section)}</strong>
                          <span>{humanizeLabel(item.fieldKey)}</span>
                          {item.comment && <p>{item.comment}</p>}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="detail-empty">No review items requested.</p>
                  )}
                </StructuredDetailSection>

                {Array.isArray(detailData.history) && (
                  <StructuredDetailSection title="Application History">
                    {detailData.history.length > 0 ? (
                      <div className="history-timeline">
                        {detailData.history.map((item, index) => (
                          <div className="history-item" key={`${item.fromStatus}-${item.toStatus}-${item.at}-${index}`}>
                            <span className="history-dot" />
                            <div className="history-content">
                              <strong>{humanizeLabel(item.fromStatus)} → {humanizeLabel(item.toStatus)}</strong>
                              {item.reason && <p>{item.reason}</p>}
                              <small>
                                {formatDateTime(item.at)}
                                {item.round ? ` • Round ${item.round}` : ''}
                              </small>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="detail-empty">No application history available.</p>
                    )}
                  </StructuredDetailSection>
                )}

                {Array.isArray(detailData.consents) && (
                  <StructuredDetailSection title="Consents">
                    {detailData.consents.length > 0 ? (
                      <div className="consent-list">
                        {detailData.consents.map((consent, index) => (
                          <div className="consent-item" key={`${consent.document}-${consent.version}-${index}`}>
                            <div>
                              <strong>{humanizeLabel(consent.document)}</strong>
                              {consent.version && <span>Version {consent.version}</span>}
                            </div>
                            <small>{formatDateTime(consent.acceptedAt)}</small>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="detail-empty">No consents recorded.</p>
                    )}
                  </StructuredDetailSection>
                )}

                <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
                  <h4>Documents ({documents.length})</h4>
                  {documents.length === 0 ? (
                    <p className="modal-desc">No documents attached.</p>
                  ) : (
                    <div className="doc-list">
                      {documents.map((doc) => (
                        <div key={doc.id} className="doc-item">
                          <div>
                            <strong>{doc.documentType || doc.type || doc.fileName || doc.name || 'Document'}</strong>
                            <div style={{ color: 'var(--color-muted)', fontSize: '.8rem' }}>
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
                    onClick={() => setNotesAction({ type: 'approve', app: { applicationId: detailAppId } })}
                  >
                    <CheckCircle size={14} /> Approve
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setNotesAction({ type: 'requestChanges', app: { applicationId: detailAppId } })}
                  >
                    <MessageSquareWarning size={14} /> Request Changes
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => setNotesAction({ type: 'reject', app: { applicationId: detailAppId } })}
                  >
                    <XCircle size={14} /> Reject
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setNotesAction({ type: 'reopen', app: { applicationId: detailAppId } })}
                  >
                    <FolderOpen size={14} /> Reopen
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => setNotesAction({ type: 'suspend', app: { applicationId: detailAppId } })}
                  >
                    <PauseCircle size={14} /> Suspend
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setNotesAction({ type: 'reinstate', app: { applicationId: detailAppId } })}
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

      {activeNotesCfg && (
        <ReasonModal
          open={!!notesAction}
          title={activeNotesCfg.title}
          label="Notes"
          placeholder={activeNotesCfg.placeholder}
          confirmText={activeNotesCfg.confirmText}
          confirmVariant={activeNotesCfg.variant}
          loading={actionLoading}
          onConfirm={handleNotesConfirm}
          onCancel={() => setNotesAction(null)}
        />
      )}
    </>
  );
}
