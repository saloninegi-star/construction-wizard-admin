import { useMemo, useState } from 'react';
import { Eye, RefreshCw, Search } from 'lucide-react';
import Card from './Card.jsx';
import DataTable from './DataTable.jsx';
import Button from './Button.jsx';
import Pagination from './Pagination.jsx';
import DetailModal from './DetailModal.jsx';
import { usePaginatedQuery } from '../../hooks/usePaginatedQuery.js';

export default function LmsListPage({
  title,
  subtitle,
  fetcher,
  columns,
  detailTitle = 'Record Detail',
  emptyMessage = 'No records found.',
  searchPlaceholder = 'Filter current page…',
  pageSize = 20,
}) {
  const [search, setSearch] = useState('');
  const [selectedRow, setSelectedRow] = useState(null);

  const { page, setPage, rows, meta, loading, error, reload } = usePaginatedQuery(fetcher, {
    pageSize,
    errorMessage: `Failed to load ${title.toLowerCase()}.`,
  });

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) => JSON.stringify(row).toLowerCase().includes(q));
  }, [rows, search]);

  const tableColumns = useMemo(
    () => [
      ...columns,
      {
        key: '_inspect',
        header: 'Details',
        render: (row) => (
          <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedRow(row)}>
            <Eye size={14} /> View
          </Button>
        ),
      },
    ],
    [columns]
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="page-sub">{subtitle}</p>}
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
              placeholder={searchPlaceholder}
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
          <p className="empty">Loading {title.toLowerCase()}…</p>
        ) : filteredRows.length > 0 ? (
          <>
            <DataTable columns={tableColumns} rows={filteredRows} />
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
          <p className="empty">{emptyMessage}</p>
        )}
      </Card>

      <DetailModal
        open={!!selectedRow}
        title={selectedRow?.title || selectedRow?.name || detailTitle}
        data={selectedRow}
        loading={false}
        error=""
        onClose={() => setSelectedRow(null)}
      />
    </>
  );
}
