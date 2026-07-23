'use client';

import { useEffect, useState } from 'react';
import type { Egg } from '@/types';
import { Card, HatchRing } from '@/ui';

const TRAIT_LABELS: Record<string, string> = {
  backgroundColor: 'Color',
  pattern: 'Pattern',
  build: 'Build',
  size: 'Size',
};

function formatCountdown(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function EggTracker({
  egg,
  onReady,
}: {
  egg: Egg;
  onReady?: () => void;
}) {
  const hatchesAtMs = new Date(egg.hatchesAt).getTime();
  const createdAtMs = egg.createdAt ? new Date(egg.createdAt).getTime() : hatchesAtMs - 60_000;
  const totalWindow = Math.max(1, hatchesAtMs - createdAtMs);
  const initiallyReady = egg.status === 'HATCHED' || hatchesAtMs <= Date.now();
  const [remainingMs, setRemainingMs] = useState(() => Math.max(0, hatchesAtMs - Date.now()));
  const [notified, setNotified] = useState(initiallyReady);

  useEffect(() => {
    if (egg.status === 'HATCHED') {
      setRemainingMs(0);
      return;
    }

    const tick = () => {
      const ms = hatchesAtMs - Date.now();
      setRemainingMs(Math.max(0, ms));
      return ms > 0;
    };

    if (!tick()) return;
    const id = setInterval(() => {
      if (!tick()) clearInterval(id);
    }, 1000);

    return () => clearInterval(id);
  }, [egg.status, hatchesAtMs]);

  useEffect(() => {
    if (notified) return;
    if (egg.status === 'HATCHED' || remainingMs > 0) return;
    setNotified(true);
    onReady?.();
  }, [egg.status, remainingMs, notified, onReady]);

  const traits = egg.traits ?? [];
  const isHatched = egg.status === 'HATCHED' || remainingMs <= 0;
  const statusLabel = egg.status === 'HATCHED' ? 'Hatched' : isHatched ? 'Ready' : 'Incubating';
  const elapsed = Math.min(totalWindow, Math.max(0, totalWindow - remainingMs));
  const progress = egg.status === 'HATCHED' || isHatched ? 1 : elapsed / totalWindow;
  const ringLabel =
    egg.status === 'HATCHED' ? 'Hatched' : isHatched ? 'Ready' : formatCountdown(remainingMs);

  return (
    <Card className="flex h-full flex-col gap-5" padding="lg">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-5">
        <HatchRing progress={progress} label={ringLabel} ready={isHatched && egg.status !== 'HATCHED'} />
        <div className="min-w-0 flex-1 space-y-2 text-center sm:text-left">
          <p className="font-mono-stat text-[10px] uppercase tracking-[0.16em] text-[var(--smoke)]">
            {statusLabel}
          </p>
          <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
            {egg.parentA?.name ?? 'Parent A'} × {egg.parentB?.name ?? 'Parent B'}
          </h3>
          <p className="text-sm leading-relaxed text-[var(--smoke)]">
            {egg.status === 'HATCHED' ? (
              <>
                Hatched as{' '}
                <span className="font-medium text-[var(--ink)]">
                  {egg.hatchedDragon?.name ?? 'Baby Dragon'}
                </span>
              </>
            ) : isHatched ? (
              'The seal is warm — refresh to claim the hatch.'
            ) : (
              'The egg rests in the ledger until the seal completes.'
            )}
          </p>
        </div>
      </div>

      {traits.length > 0 ? (
        <ul className="mt-auto grid grid-cols-2 gap-2.5">
          {traits.map((trait) => (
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
      ) : null}
    </Card>
  );
}
