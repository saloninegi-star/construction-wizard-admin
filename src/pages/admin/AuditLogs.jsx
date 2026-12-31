import { useState } from 'react';
import { Eye, RefreshCw } from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import Button from '../../components/common/Button.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import DetailModal from '../../components/common/DetailModal.jsx';
import { usePaginatedQuery } from '../../hooks/usePaginatedQuery.js';
import { listAuditLogs } from '../../services/auditLogService.js';

function formatTimestamp(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}

export default function AuditLogs() {
  const [selectedLog, setSelectedLog] = useState(null);

  const { setPage, rows, meta, loading, error, reload } = usePaginatedQuery(listAuditLogs, {
    pageSize: 20,
    errorMessage: 'Failed to load audit logs.',
  });

  // TODO: Confirm exact actor/target response keys on GET /api/v1/admin/audit-logs once sample payload is verified.
  const columns = [
    {
      key: 'action',
      header: 'Action',
      render: (r) => <span className="cell-title">{r.action || r.eventType || r.event || '—'}</span>,
    },
    {
      key: 'actor',
      header: 'Actor',
      render: (r) =>
        r.actorLabel ||
        r.actorEmail ||
        r.actorName ||
        r.performedBy ||
        r.adminEmail ||
        '—',
    },
    {
      key: 'target',
      header: 'Target',
      render: (r) => r.targetType || r.entityType || r.resourceType || '—',
    },
    {
      key: 'createdAt',
      header: 'Timestamp',
      render: (r) => formatTimestamp(r.createdAt || r.timestamp || r.occurredAt),
    },
    {
      key: 'details',
      header: 'Details',
      render: (r) => (
        <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedLog(r)}>
          <Eye size={14} /> Inspect
        </Button>
      ),
    },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Audit Logs</h1>
          <p className="page-sub">Review administrative actions and security audit trail.</p>
        </div>
        <Button type="button" variant="ghost" onClick={reload} disabled={loading}>
          <RefreshCw size={16} /> Refresh
        </Button>
      </div>

      <Card>
        {error && (
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
            <Button type="button" variant="ghost" size="sm" onClick={reload}>
              Retry
            </Button>
          </div>
        )}

        {loading ? (
          <p className="empty">Loading audit logs…</p>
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
          <p className="empty">No audit logs found.</p>
        )}
      </Card> 

      <DetailModal
        open={!!selectedLog}
        title={selectedLog?.action || 'Audit Log Detail'}
        data={selectedLog}
        loading={false}
        error=""
        onClose={() => setSelectedLog(null)}
      />
    </>
  );
}
