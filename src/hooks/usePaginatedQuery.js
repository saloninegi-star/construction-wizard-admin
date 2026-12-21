import { useCallback, useEffect, useState } from 'react';
import { useToast } from '../context/ToastContext.jsx';

export function usePaginatedQuery(fetcher, { initialPage = 0, pageSize = 20, deps = [], errorMessage = 'Failed to load data.' } = {}) {
  const toast = useToast();
  const [page, setPage] = useState(initialPage);
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ totalElements: 0, totalPages: 0, page: initialPage, size: pageSize });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await fetcher({ page, size: pageSize });
      setRows(result.content || []);
      setMeta({
        totalElements: result.totalElements ?? 0,
        totalPages: result.totalPages ?? 0,
        page: result.page ?? page,
        size: result.size ?? pageSize,
      });
    } catch (err) {
      const msg = err.message || errorMessage;
      setError(msg);
      toast?.error(msg);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetcher, page, pageSize, errorMessage, toast, ...deps]);

  useEffect(() => {
    reload();
  }, [reload]);

  return {
    page,
    setPage,
    rows,
    meta,
    loading,
    error,
    reload,
  };
}
