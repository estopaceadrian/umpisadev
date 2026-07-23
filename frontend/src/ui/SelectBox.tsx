import React from 'react';

export type SelectBoxProps = {
  label?: string;
  value?: string;
  onChange?: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  options?: Array<{ value: string; label: string }>;
  fullWidth?: boolean;
  error?: string;
  disabled?: boolean;
};

export function SelectBox({
  label,
  value,
  onChange,
  options = [],
  fullWidth = false,
  error,
  disabled,
}: SelectBoxProps) {
  return (
    <label className={`flex flex-col gap-1.5 ${fullWidth ? 'w-full' : ''}`}>
      {label ? (
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--smoke)]">
          {label}
        </span>
      ) : null}
      <select
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`rounded-[var(--radius)] border bg-[var(--surface-raised)] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none focus-visible:shadow-[var(--focus-ring)] disabled:opacity-60 ${
          error ? 'border-[var(--ember)]' : 'border-[var(--border)] focus:border-[var(--gilt)]'
        }`}
      >
        <option value="">Choose…</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? <span className="text-xs text-[var(--ember)]">{error}</span> : null}
    </label>
  );
}
