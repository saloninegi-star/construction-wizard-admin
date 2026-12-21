import { useCallback, useEffect, useState } from 'react';
import { useToast } from '../context/ToastContext.jsx';

export function useAsyncQuery(fetcher, { deps = [], errorMessage = 'Failed to load data.' } = {}) {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetcher();
      setData(res);
    } catch (err) {
      const msg = err.message || errorMessage;
      setError(msg);
      toast?.error(msg);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetcher, errorMessage, toast, ...deps]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, loading, error, reload };
}
