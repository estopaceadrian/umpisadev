import { clampProgress } from '@/lib/format';

type HatchRingProps = {
  /** 0–1 progress toward hatch (1 = ready) */
  progress: number;
  label: string;
  ready?: boolean;
  size?: number;
};

export function HatchRing({ progress, label, ready = false, size = 112 }: HatchRingProps) {
  const stroke = 6;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = clampProgress(progress);
  const offset = circumference * (1 - clamped);

  return (
    <div
      className={`relative inline-flex items-center justify-center ${ready ? 'animate-[egg-pulse_2.4s_ease-in-out_infinite] motion-reduce:animate-none' : ''}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={label}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={ready ? 'var(--ember)' : 'var(--gilt)'}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-700 ease-out motion-reduce:transition-none"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
        <span
          className={`font-mono-stat text-[11px] font-medium uppercase tracking-[0.12em] ${
            ready ? 'text-[var(--ember)]' : 'text-[var(--ink)]'
          }`}
        >
          {label}
        </span>
      </div>
    </div>
  );
}
