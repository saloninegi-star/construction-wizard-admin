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
import { approveProduct, listProducts, rejectProduct } from '../../services/productService.js';

const getProductId = (row) => row?.productId || row?.id;

export default function Products() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [selectedRow, setSelectedRow] = useState(null);
  const [approveTarget, setApproveTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const { setPage, rows, meta, loading, error, reload } = usePaginatedQuery(listProducts, {
    pageSize: 20,
    errorMessage: 'Failed to load educational products.',
  });

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }, [rows, search]);

  const handleApprove = async () => {
    const id = getProductId(approveTarget);
    if (!id) return;
    setActionLoading(true);
    try {
      await approveProduct(id);
      toast.success('Product approved.');
      setApproveTarget(null);
      reload();
    } catch (err) {
      toast.error(err.message || 'Failed to approve product.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (reason) => {
    const id = getProductId(rejectTarget);
    if (!id) return;
    setActionLoading(true);
    try {
      await rejectProduct(id, { reason });
      toast.success('Product rejected.');
      setRejectTarget(null);
      reload();
    } catch (err) {
      toast.error(err.message || 'Failed to reject product.');
    } finally {
      setActionLoading(false);
    }
  };

  // TODO: Confirm exact response field keys from GET /api/v1/admin/products once sample payload is available.
  const columns = [
    {
      key: 'title',
      header: 'Product',
      render: (r) => <span className="cell-title">{r.title || r.name || 'Product'}</span>,
    },
    {
      key: 'type',
      header: 'Type',
      render: (r) => r.type || r.productType || '—',
    },
    {
      key: 'creator',
      header: 'Creator / Mentor',
      render: (r) => r.mentorName || r.creatorName || r.creator || '—',
    },
    {
      key: 'price',
      header: 'Price',
      render: (r) => r.price ?? '—',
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
          <h1>Educational Products</h1>
          <p className="page-sub">Review and moderate physical kits and digital resources.</p>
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
          <p className="empty">Loading educational products…</p>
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
          <p className="empty">No educational products found.</p>
        )}
      </Card>

      <DetailModal
        open={!!selectedRow}
        title={selectedRow?.title || selectedRow?.name || 'Product Detail'}
        data={selectedRow}
        loading={false}
        error=""
        onClose={() => setSelectedRow(null)}
      />

      <ConfirmModal
        open={!!approveTarget}
        title="Approve product?"
        message={
          approveTarget
            ? `Approve ${approveTarget.title || approveTarget.name || 'this product'}?`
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
        title="Reject product"
        description={
          rejectTarget
            ? `Reject ${rejectTarget.title || rejectTarget.name || 'this product'}?`
            : ''
        }
        label="Reason"
        placeholder="Incomplete details"
        confirmText="Reject product"
        confirmVariant="danger"
        loading={actionLoading}
        onConfirm={handleReject}
        onCancel={() => setRejectTarget(null)}
      />
    </>
  );
}
