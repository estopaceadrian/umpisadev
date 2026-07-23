import type { ReactNode } from 'react';

export type AlertProps = {
  variant?: 'error' | 'info' | 'success';
  children: ReactNode;
  className?: string;
};

const variantClass = {
  error: 'border-[var(--ember)]/35 bg-[var(--danger-soft)] text-[var(--ember)]',
  info: 'border-[var(--gilt)]/50 bg-[var(--primary-soft)] text-[var(--verdant-deep)]',
  success: 'border-[var(--verdant)]/30 bg-[var(--primary-soft)] text-[var(--verdant)]',
} as const;

export function Alert({ variant = 'info', children, className = '' }: AlertProps) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`rounded-[var(--radius)] border px-4 py-3 text-sm leading-relaxed ${variantClass[variant]} ${className}`}
    >
      {children}
    </div>
  );
}
