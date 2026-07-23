'use client';

import { useCallback, useEffect, useState } from 'react';
import { gql } from '@/services/api';
import { MY_EGGS_QUERY } from '@/services/egg.queries';
import type { Egg } from '@/types';

export function useEggs() {
  const [eggs, setEggs] = useState<Egg[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEggs = useCallback(async (opts?: { silent?: boolean }) => {
    if (!opts?.silent) setLoading(true);
    setError(null);

    try {
      const res = await gql<{ myEggs: Egg[] }>(MY_EGGS_QUERY);

      if (res.errors?.length) {
        setError(res.errors[0]?.message || 'Failed to load eggs');
        return;
      }

      setEggs(res.data?.myEggs || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load eggs');
    } finally {
      if (!opts?.silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEggs();
  }, [loadEggs]);

  const reload = useCallback(() => loadEggs({ silent: true }), [loadEggs]);

  return { eggs, loading, error, reload };
}
