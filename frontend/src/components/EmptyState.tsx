import type { ReactNode } from 'react';
import { Button } from '@/ui';

export type EmptyStateProps = {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  children?: ReactNode;
};

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  children,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-[var(--radius)] border border-dashed border-[var(--border-strong)] bg-[var(--surface)]/80 px-6 py-10 sm:px-8 sm:py-12">
      <div className="max-w-md space-y-2">
        <h2 className="font-display text-xl font-semibold text-[var(--ink)]">{title}</h2>
        {description ? (
          <p className="text-sm leading-relaxed text-[var(--smoke)]">{description}</p>
        ) : null}
      </div>
      {children}
      {actionLabel && onAction ? <Button onClick={onAction}>{actionLabel}</Button> : null}
    </div>
  );
}
