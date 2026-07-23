export type SpinnerProps = {
  label?: string;
  className?: string;
};

export function Spinner({ label = 'Loading…', className = '' }: SpinnerProps) {
  return (
    <div className={`flex items-center gap-3 py-2 text-sm text-[var(--smoke)] ${className}`}>
      <span
        aria-hidden
        className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--verdant)] motion-reduce:animate-none"
      />
      <span className="font-mono-stat text-xs uppercase tracking-[0.14em]">{label}</span>
    </div>
  );
}
