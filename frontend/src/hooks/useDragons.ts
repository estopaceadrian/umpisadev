'use client';

import { useState, useCallback, useEffect } from 'react';
import {
  DRAGONS_QUERY,
  CREATE_DRAGON_MUTATION,
  UPDATE_DRAGON_MUTATION,
  DELETE_DRAGON_MUTATION,
} from '@/services/dragon.queries';
import { gql } from '@/services/api';
import type { Dragon } from '@/types';

export type DragonMutationError =
  | { type: 'unknown'; message: string }
  | { type: 'empty_name'; message: string };

export function useDragons() {
  const [dragons, setDragons] = useState<Dragon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<DragonMutationError | null>(null);

  const loadDragons = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await gql<{ dragons: Dragon[] }>(DRAGONS_QUERY);

      if (res.errors?.length) {
        setError({
          type: 'unknown',
          message: res.errors[0]?.message || 'Failed to load dragons',
        });
        return;
      }

      setDragons(res.data?.dragons || []);
    } catch (err) {
      setError({
        type: 'unknown',
        message: err instanceof Error ? err.message : 'Failed to load dragons',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDragons();
  }, [loadDragons]);

  const createDragon = useCallback(async (data: { name: string }) => {
    setError(null);

    const trimmed = data.name?.trim();
    if (!trimmed) {
      setError({ type: 'empty_name', message: 'Dragon name is required' });
      return null;
    }

    try {
      const res = await gql<{ createDragon: Dragon }>(CREATE_DRAGON_MUTATION, {
        name: trimmed,
      });

      if (res.errors?.length || !res.data?.createDragon) {
        setError({
          type: 'unknown',
          message: res.errors?.[0]?.message || 'Failed to create dragon',
        });
        return null;
      }

      const created = res.data.createDragon;
      setDragons((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      return created;
    } catch (err) {
      setError({
        type: 'unknown',
        message: err instanceof Error ? err.message : 'Failed to create dragon',
      });
      return null;
    }
  }, []);

  const updateDragon = useCallback(async (id: string, data: { name: string }) => {
    setError(null);
    const trimmed = data.name?.trim();
    if (!trimmed) {
      setError({ type: 'empty_name', message: 'Dragon name is required' });
      return null;
    }

    try {
      const res = await gql<{ updateDragon: Dragon }>(UPDATE_DRAGON_MUTATION, {
        id,
        name: trimmed,
      });

      if (res.errors?.length || !res.data?.updateDragon) {
        setError({
          type: 'unknown',
          message: res.errors?.[0]?.message || 'Failed to update dragon',
        });
        return null;
      }

      const updated = res.data.updateDragon;
      setDragons((prev) =>
        prev
          .map((dragon) => (dragon.id === id ? updated : dragon))
          .sort((a, b) => a.name.localeCompare(b.name)),
      );
      return updated;
    } catch (err) {
      setError({
        type: 'unknown',
        message: err instanceof Error ? err.message : 'Failed to update dragon',
      });
      return null;
    }
  }, []);

  const deleteDragon = useCallback(async (id: string) => {
    setError(null);

    try {
      const res = await gql<{ deleteDragon: boolean }>(DELETE_DRAGON_MUTATION, { id });

      if (res.errors?.length || res.data?.deleteDragon !== true) {
        setError({
          type: 'unknown',
          message: res.errors?.[0]?.message || 'Failed to delete dragon',
        });
        return false;
      }

      setDragons((prev) => prev.filter((dragon) => dragon.id !== id));
      return true;
    } catch (err) {
      setError({
        type: 'unknown',
        message: err instanceof Error ? err.message : 'Failed to delete dragon',
      });
      return false;
    }
  }, []);

  return {
    dragons,
    loading,
    error,
    loadDragons,
    createDragon,
    updateDragon,
    deleteDragon,
  };
}
