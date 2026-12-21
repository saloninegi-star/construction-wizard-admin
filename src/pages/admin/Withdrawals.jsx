import { useMemo, useState } from 'react';
import { CheckCircle, Eye, RefreshCw, Search, XCircle } from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import DetailModal from '../../components/common/DetailModal.jsx';
import ConfirmModal from '../../components/common/ConfirmModal.jsx';
import ReasonModal from '../../components/common/ReasonModal.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { usePaginatedQuery } from '../../hooks/usePaginatedQuery.js';
import {
  approveWithdrawal,
  listWithdrawals,
  rejectWithdrawal,
} from '../../services/withdrawalService.js';

const getWithdrawalId = (row) => row?.withdrawalId || row?.id;

export default function Withdrawals() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [selectedRow, setSelectedRow] = useState(null);
  const [approveTarget, setApproveTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const { setPage, rows, meta, loading, error, reload } = usePaginatedQuery(listWithdrawals, {
    pageSize: 20,
    errorMessage: 'Failed to load withdrawals.',
  });

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }, [rows, search]);

  const handleApprove = async () => {
    const id = getWithdrawalId(approveTarget);
    if (!id) return;
    setActionLoading(true);
    try {
      await approveWithdrawal(id);
      toast.success('Withdrawal approved.');
      setApproveTarget(null);
      reload();
    } catch (err) {
      toast.error(err.message || 'Failed to approve withdrawal.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (reason) => {
    const id = getWithdrawalId(rejectTarget);
    if (!id) return;
    setActionLoading(true);
    try {
      await rejectWithdrawal(id, { reason });
      toast.success('Withdrawal rejected.');
      setRejectTarget(null);
      reload();
    } catch (err) {
      toast.error(err.message || 'Failed to reject withdrawal.');
    } finally {
      setActionLoading(false);
    }
  };

  // TODO: Confirm exact response field keys from GET /api/v1/admin/withdrawals once sample payload is available.
  const columns = [
    {
      key: 'user',
      header: 'Mentor / User',
      render: (r) => (
        <span className="cell-title">
          {r.mentorName || r.userName || r.userEmail || 'Mentor'}
        </span>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (r) => r.amount ?? r.requestedAmount ?? '—',
    },
    {
      key: 'createdAt',
      header: 'Requested',
      render: (r) => r.createdAt || r.requestedAt || '—',
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (r.status ? <Badge>{r.status}</Badge> : '—'),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="row-actions">
          <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedRow(r)}>
            <Eye size={14} /> View
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={() => setApproveTarget(r)}>
            <CheckCircle size={14} /> Approve
          </Button>
          <Button type="button" variant="danger" size="sm" onClick={() => setRejectTarget(r)}>
            <XCircle size={14} /> Reject
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Withdrawals</h1>
          <p className="page-sub">Review, approve, or reject mentor payout withdrawal requests.</p>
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
              placeholder="Filter current page…"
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
          <p className="empty">Loading withdrawals…</p>
        ) : filteredRows.length > 0 ? (
          <>
            <DataTable columns={columns} rows={filteredRows} />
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
          <p className="empty">No withdrawals found.</p>
        )}
      </Card>

      <DetailModal
        open={!!selectedRow}
        title={selectedRow?.mentorName || selectedRow?.userName || 'Withdrawal Detail'}
        data={selectedRow}
        loading={false}
        error=""
        onClose={() => setSelectedRow(null)}
      />

      <ConfirmModal
        open={!!approveTarget}
        title="Approve withdrawal?"
        message={
          approveTarget
            ? `Approve withdrawal for ${approveTarget.mentorName || approveTarget.userName || 'this user'}?`
            : ''
        }
        confirmText="Approve"
        icon={CheckCircle}
        loading={actionLoading}
        onConfirm={handleApprove}
        onCancel={() => setApproveTarget(null)}
      />

      <ReasonModal
        open={!!rejectTarget}
        title="Reject withdrawal"
        description={
          rejectTarget
            ? `Reject withdrawal for ${rejectTarget.mentorName || rejectTarget.userName || 'this user'}?`
            : ''
        }
        label="Reason"
        placeholder="Verification failed"
        confirmText="Reject withdrawal"
        confirmVariant="danger"
        loading={actionLoading}
        onConfirm={handleReject}
        onCancel={() => setRejectTarget(null)}
      />
    </>
  );
}
