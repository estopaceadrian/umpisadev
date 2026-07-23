import type { ReactNode } from 'react';

export type CardProps = {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
};

const paddingClass = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-5 sm:p-6 lg:p-7',
} as const;

export function Card({ children, className = '', padding = 'md' }: CardProps) {
  return (
    <div
      className={[
        'min-w-0 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]',
        'shadow-[var(--shadow-sm)]',
        'bg-[linear-gradient(180deg,var(--surface-raised)_0%,var(--surface)_48%)]',
        paddingClass[padding],
        className,
      ].join(' ')}
    >
      {children}
    </div>
  );
}
