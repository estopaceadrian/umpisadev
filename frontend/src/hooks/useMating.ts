'use client';

import { useCallback, useState } from 'react';
import { gql } from '@/services/api';
import { MATE_DRAGONS_MUTATION } from '@/services/mating.queries';
import { useDragons } from '@/hooks/useDragons';
import type { DragonTrait, Egg } from '@/types';

export type MatingFormState = {
  dragonAId: string;
  dragonBId: string;
};

export type MateDragonResult = {
  id: string;
  parentAName?: string;
  parentBName?: string;
  status?: string;
  hatchesAt?: string;
  traits: DragonTrait[];
};

export function useMating() {
  const [form, setForm] = useState<MatingFormState>({ dragonAId: '', dragonBId: '' });
  const [submitting, setSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState<MateDragonResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { dragons, loading, error: dragonsError } = useDragons();

  const updateField = useCallback((field: keyof MatingFormState, value: string) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      // Keep parents distinct — clear the other side if it matches.
      if (field === 'dragonAId' && value && value === prev.dragonBId) {
        next.dragonBId = '';
      }
      if (field === 'dragonBId' && value && value === prev.dragonAId) {
        next.dragonAId = '';
      }
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setLastResult(null);
    setError(null);
  }, []);

  const mateDragons = useCallback(async () => {
    setError(null);
    setLastResult(null);
    setSubmitting(true);

    if (!form.dragonAId || !form.dragonBId) {
      setError('Select both parents');
      setSubmitting(false);
      return;
    }

    if (form.dragonAId === form.dragonBId) {
      setError('Pick two different dragons');
      setSubmitting(false);
      return;
    }

    try {
      const res = await gql<{ mateDragons?: Egg }>(MATE_DRAGONS_MUTATION, {
        dragonAId: form.dragonAId,
        dragonBId: form.dragonBId,
      });

      if (res.errors?.length) {
        setError(res.errors[0]?.message || 'Mating failed');
        return;
      }

      const data = res.data?.mateDragons;
      if (!data) {
        setError('Mating returned no egg');
        return;
      }

      const parentAName = dragons.find((d) => d.id === form.dragonAId)?.name || data.parentA?.name || '';
      const parentBName = dragons.find((d) => d.id === form.dragonBId)?.name || data.parentB?.name || '';

      setLastResult({
        id: data.id,
        parentAName,
        parentBName,
        status: data.status,
        hatchesAt: data.hatchesAt
          ? new Date(data.hatchesAt).toLocaleString(undefined, {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            })
          : 'soon',
        traits: data.traits ?? [],
      });

      setForm({ dragonAId: '', dragonBId: '' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Mating failed');
    } finally {
      setSubmitting(false);
    }
  }, [form.dragonAId, form.dragonBId, dragons]);

  return {
    form,
    dragons,
    loading,
    dragonsError,
    submitting,
    lastResult,
    error,
    updateField,
    mateDragons,
    reset,
  };
}
