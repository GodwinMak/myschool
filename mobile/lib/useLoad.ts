import { useCallback, useEffect, useState } from 'react';
import { api, errText } from './api';

/** GET a path and keep data / error / refreshing state. Pass `null` to skip. */
export function useLoad<T = any>(path: string | null, params?: Record<string, any>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const key = JSON.stringify(params ?? {});

  const reload = useCallback(async () => {
    if (!path) return;
    try {
      setError(null);
      setData((await api.get(path, { params })).data);
    } catch (e) {
      setError(errText(e, 'Could not load'));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, key]);

  useEffect(() => { reload(); }, [reload]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  }, [reload]);

  return { data, error, refreshing, refresh, reload };
}
