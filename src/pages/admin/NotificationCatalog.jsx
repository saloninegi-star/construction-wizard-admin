import { useMemo, useState } from 'react';
import { Eye, RefreshCw, Search } from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import DetailModal from '../../components/common/DetailModal.jsx';
import { useAsyncQuery } from '../../hooks/useAsyncQuery.js';
import { getNotificationCatalog } from '../../services/notificationCatalogService.js';

// TODO: Confirm exact response shape from GET /api/v1/admin/notification-catalog once sample payload is available.
function normalizeCatalog(payload) {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.items)) return payload.items;
  if (Array.isArray(payload.catalog)) return payload.catalog;
  if (Array.isArray(payload.notifications)) return payload.notifications;
  if (Array.isArray(payload.templates)) return payload.templates;
  if (Array.isArray(payload.content)) return payload.content;
  if (typeof payload === 'object') {
    return Object.entries(payload).map(([key, value]) =>
      value && typeof value === 'object' && !Array.isArray(value)
        ? { key, ...value }
        : { key, value }
    );
  }
  return [];
}

export default function NotificationCatalog() {
  const [search, setSearch] = useState('');
  const [selectedRow, setSelectedRow] = useState(null);

  const { data, loading, error, reload } = useAsyncQuery(getNotificationCatalog, {
    errorMessage: 'Failed to load notification catalog.',
  });

  const rows = useMemo(() => normalizeCatalog(data), [data]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }, [rows, search]);

  const columns = [
    {
      key: 'code',
      header: 'Code',
      render: (r) => (
        <span className="cell-title">
          {r.code || r.key || r.eventType || r.type || r.name || r.id || '—'}
        </span>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (r) => r.category || '—',
    },
    {
      key: 'channel',
      header: 'Channels',
      render: (r) =>
        Array.isArray(r.defaultChannels)
          ? r.defaultChannels.join(', ')
          : r.channel || (Array.isArray(r.channels) ? r.channels.join(', ') : '—'),
    },
    {
      key: 'title',
      header: 'Title',
      render: (r) => r.title || r.subject || r.description || '—',
    },
    {
      key: 'critical',
      header: 'Priority',
      render: (r) =>
        r.critical === true ? (
          <Badge tone="warning">Critical</Badge>
        ) : r.critical === false ? (
          <Badge tone="muted">Standard</Badge>
        ) : r.status ? (
          <Badge>{r.status}</Badge>
        ) : (
          '—'
        ),
    },
    {
      key: 'inspect',
      header: 'Details',
      render: (r) => (
        <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedRow(r)}>
          <Eye size={14} /> View
        </Button>
      ),
    },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Notification Catalog</h1>
          <p className="page-sub">Inspect configured notification events, channels, and templates.</p>
        </div>
        <Button type="button" variant="ghost" onClick={reload} disabled={loading}>
          <RefreshCw size={16} /> Refresh
        </Button>
      </div>

      <Card>
        <div className="toolbar">
          <div className="search">
            <Search size={16} />
            <input
              placeholder="Search notification catalog…"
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
          <p className="empty">Loading notification catalog…</p>
        ) : filteredRows.length > 0 ? (
          <DataTable columns={columns} rows={filteredRows} />
        ) : (
          <p className="empty">No notification catalog entries found.</p>
        )}
      </Card>

      <DetailModal
        open={!!selectedRow}
        title={selectedRow?.code || selectedRow?.key || selectedRow?.name || 'Notification Entry'}
        data={selectedRow}
        loading={false}
        error=""
        onClose={() => setSelectedRow(null)}
      />
    </>
  );
}
