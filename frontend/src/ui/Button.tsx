import React from 'react';

export type ButtonProps = {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  fullWidth?: boolean;
  children?: React.ReactNode;
  disabled?: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
  children,
  disabled,
  className = '',
  ...rest
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-[var(--radius)] font-medium transition ' +
    'focus-visible:shadow-[var(--focus-ring)] disabled:cursor-not-allowed disabled:opacity-55 ';

  const width = fullWidth ? 'w-full' : 'w-auto';

  const variantClass =
    variant === 'primary'
      ? 'bg-[var(--verdant)] text-[var(--parchment)] hover:bg-[var(--verdant-deep)] border border-[var(--verdant-deep)]'
      : variant === 'secondary'
        ? 'border border-[var(--border-strong)] bg-[var(--surface-raised)] text-[var(--ink)] hover:border-[var(--gilt)] hover:bg-[var(--primary-soft)]'
        : variant === 'danger'
          ? 'border border-[var(--ember)]/40 bg-[var(--danger-soft)] text-[var(--ember)] hover:bg-[var(--ember)] hover:text-[var(--parchment)]'
          : 'bg-transparent text-[var(--smoke)] hover:bg-[var(--primary-soft)] hover:text-[var(--ink)]';

  const sizeClass =
    size === 'large'
      ? 'px-5 py-3 text-base'
      : size === 'small'
        ? 'px-2.5 py-1.5 text-xs tracking-wide uppercase'
        : 'px-4 py-2 text-sm';

  return (
    <button
      className={`${base}${width} ${variantClass} ${sizeClass} ${className}`}
      disabled={disabled}
      {...rest}
    >
      {children}
    </button>
  );
}
