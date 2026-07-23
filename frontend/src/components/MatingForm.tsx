'use client';

import { useRouter } from 'next/navigation';
import { useMating } from '@/hooks/useMating';
import { Alert, Button, Card, SelectBox, Spinner } from '@/ui';

const TRAIT_LABELS: Record<string, string> = {
  backgroundColor: 'Color',
  pattern: 'Pattern',
  build: 'Build',
  size: 'Size',
};

export function MatingForm() {
  const router = useRouter();
  const {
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
  } = useMating();

  if (loading && dragons.length === 0) return <Spinner label="Opening the ledger…" />;

  const parentAOptions = dragons
    .filter((d) => d.id !== form.dragonBId)
    .map((d) => ({ value: d.id, label: d.name }));

  const parentBOptions = dragons
    .filter((d) => d.id !== form.dragonAId)
    .map((d) => ({ value: d.id, label: d.name }));

  const parentAName = dragons.find((d) => d.id === form.dragonAId)?.name;
  const parentBName = dragons.find((d) => d.id === form.dragonBId)?.name;
  const canMate = Boolean(form.dragonAId && form.dragonBId) && dragons.length >= 2;

  return (
    <section className="grid w-full min-w-0 max-w-2xl gap-6">
      <Card className="grid gap-6" padding="lg">
        {dragonsError || error ? (
          <Alert variant="error">{dragonsError?.message || error}</Alert>
        ) : null}

        <div className="text-center">
          <p className="font-mono-stat text-[10px] uppercase tracking-[0.18em] text-[var(--smoke)]">
            Pairing rite
          </p>
          <p className="mt-2 font-display text-xl font-semibold text-[var(--ink)] sm:text-2xl">
            {parentAName || '—'} <span className="text-[var(--gilt)]">×</span> {parentBName || '—'}
          </p>
          <div className="ledger-rule mx-auto mt-4 max-w-xs" />
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
          <SelectBox
            label="First dragon"
            value={form.dragonAId}
            onChange={(e) => updateField('dragonAId', e.target.value)}
            options={parentAOptions}
            fullWidth
            disabled={dragons.length === 0}
          />
          <div className="hidden pb-3 text-center font-display text-2xl text-[var(--gilt)] sm:block" aria-hidden>
            ×
          </div>
          <SelectBox
            label="Second dragon"
            value={form.dragonBId}
            onChange={(e) => updateField('dragonBId', e.target.value)}
            options={parentBOptions}
            fullWidth
            disabled={dragons.length < 2}
          />
        </div>

        <div className="flex flex-col items-center gap-3 border-t border-[var(--border)] pt-5">
          <Button
            size="large"
            onClick={mateDragons}
            disabled={submitting || !canMate}
            className="min-w-[12rem]"
          >
            {submitting ? 'Sealing…' : 'Seal the pairing'}
          </Button>
          {dragons.length < 2 ? (
            <p className="text-sm text-[var(--smoke)]">
              Need at least two dragons in the ledger.{' '}
              <button
                type="button"
                className="font-medium text-[var(--verdant)] underline-offset-2 hover:underline focus-visible:shadow-[var(--focus-ring)]"
                onClick={() => router.push('/dragons')}
              >
                Record one
              </button>
            </p>
          ) : null}
        </div>
      </Card>

      {lastResult ? (
        <Card className="grid gap-5" padding="lg">
          <div className="flex items-start gap-3">
            <span className="seal-dot mt-1.5 shrink-0" aria-hidden />
            <div className="space-y-2">
              <p className="font-mono-stat text-[10px] uppercase tracking-[0.16em] text-[var(--smoke)]">
                Egg entered
              </p>
              <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
                Incubation begun
              </h3>
              <p className="text-sm text-[var(--smoke)]">
                Parents{' '}
                <span className="font-medium text-[var(--ink)]">{lastResult.parentAName}</span>
                {' × '}
                <span className="font-medium text-[var(--ink)]">{lastResult.parentBName}</span>
              </p>
              <p className="font-mono-stat text-xs text-[var(--ink)]">
                Ready ~ {lastResult.hatchesAt}
              </p>
            </div>
          </div>

          {lastResult.traits.length > 0 ? (
            <div className="space-y-3">
              <p className="font-mono-stat text-[10px] uppercase tracking-[0.16em] text-[var(--smoke)]">
                Inherited traits
              </p>
              <ul className="grid grid-cols-2 gap-2.5">
                {lastResult.traits.map((trait) => (
                  <li
                    key={`${trait.traitType}-${trait.traitValue}`}
                    className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--primary-soft)]/50 px-3 py-2.5"
                  >
                    <div className="font-mono-stat text-[10px] uppercase tracking-[0.14em] text-[var(--smoke)]">
                      {TRAIT_LABELS[trait.traitType] ?? trait.traitType}
                    </div>
                    <div className="mt-0.5 text-sm font-semibold capitalize text-[var(--ink)]">
                      {trait.traitValue}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2 border-t border-[var(--border)] pt-5">
            <Button type="button" variant="secondary" onClick={reset}>
              Pair again
            </Button>
            <Button type="button" variant="ghost" onClick={() => router.push('/eggs')}>
              View eggs
            </Button>
          </div>
        </Card>
      ) : null}
    </section>
  );
}
