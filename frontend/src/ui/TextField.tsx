import React from 'react';

export type TextFieldProps = {
  label?: string;
  error?: string;
  fullWidth?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement>;

export function TextField({ label, error, fullWidth = false, className = '', ...rest }: TextFieldProps) {
  return (
    <label className={`flex flex-col gap-1.5 ${fullWidth ? 'w-full' : ''}`}>
      {label ? (
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--smoke)]">
          {label}
        </span>
      ) : null}
      <input
        {...rest}
        className={[
          'rounded-[var(--radius)] border bg-[var(--surface-raised)] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none transition',
          'focus-visible:shadow-[var(--focus-ring)]',
          error ? 'border-[var(--ember)]' : 'border-[var(--border)] focus:border-[var(--gilt)]',
          className,
        ]
          .join(' ')
          .trim()}
      />
      {error ? <span className="text-xs text-[var(--ember)]">{error}</span> : null}
    </label>
  );
}
