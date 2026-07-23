import type { Dragon } from '@/types';
import { Button, Card } from '@/ui';
import { formatCreatedAt } from '@/lib/format';

const TRAIT_LABELS: Record<string, string> = {
  backgroundColor: 'Color',
  pattern: 'Pattern',
  build: 'Build',
  size: 'Size',
};

export function DragonCard({
  dragon,
  onEdit,
  onDelete,
}: {
  dragon: Dragon;
  onEdit: (dragon: Dragon) => void;
  onDelete: (id: string) => void;
}) {
  const traits = dragon.traits ?? [];
  const hasParents = !!(dragon.parentA || dragon.parentB);

  return (
    <Card className="flex h-full flex-col gap-5" padding="lg">
      <div className="min-w-0 space-y-2">
        <div className="flex items-start gap-2">
          <span className="seal-dot mt-1.5 shrink-0 opacity-80" aria-hidden />
          <h3 className="font-display truncate text-xl font-semibold text-[var(--ink)]">
            {dragon.name}
          </h3>
        </div>
        <p className="pl-4 text-sm leading-relaxed text-[var(--smoke)]">
          {hasParents ? (
            <>
              Lineage{' '}
              <span className="font-medium text-[var(--ink)]">
                {dragon.parentA?.name ?? '—'} × {dragon.parentB?.name ?? '—'}
              </span>
            </>
          ) : (
            <span className="font-mono-stat text-[11px] uppercase tracking-[0.12em]">
              Original entry
            </span>
          )}
        </p>
        <p className="pl-4 font-mono-stat text-[11px] uppercase tracking-[0.12em] text-[var(--smoke)]">
          Created{' '}
          <time dateTime={dragon.createdAt} className="text-[var(--ink)]">
            {formatCreatedAt(dragon.createdAt)}
          </time>
        </p>
      </div>

      {traits.length > 0 ? (
        <ul className="grid grid-cols-2 gap-2.5">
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
      ) : (
        <p className="text-sm text-[var(--smoke)]">No traits recorded</p>
      )}

      <div className="mt-auto flex gap-2 border-t border-[var(--border)] pt-5">
        <Button variant="secondary" size="small" className="flex-1" onClick={() => onEdit(dragon)}>
          Edit
        </Button>
        <Button variant="danger" size="small" className="flex-1" onClick={() => onDelete(dragon.id)}>
          Delete
        </Button>
      </div>
    </Card>
  );
}
