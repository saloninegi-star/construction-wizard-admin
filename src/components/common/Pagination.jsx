import Button from './Button.jsx';

export default function Pagination({ page, totalPages, totalElements, size, onPageChange, disabled }) {
  if (totalPages <= 1 && totalElements <= size) return null;

  const start = totalElements === 0 ? 0 : page * size + 1;
  const end = Math.min((page + 1) * size, totalElements);

  return (
    <div className="pagination">
      <span className="pagination-info">
        Showing {start}–{end} of {totalElements}
      </span>
      <div className="pagination-actions">
        <Button
          type="button"
          variant="ghost"
          className="btn btn-ghost btn-sm"
          disabled={disabled || page <= 0}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <span className="pagination-page">
          Page {page + 1} of {Math.max(totalPages, 1)}
        </span>
        <Button
          type="button"
          variant="ghost"
          className="btn btn-ghost btn-sm"
          disabled={disabled || page + 1 >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
