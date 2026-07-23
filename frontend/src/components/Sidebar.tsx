'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clearToken } from '@/services/api';

const NAV = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/dragons', label: 'Dragons' },
  { href: '/eggs', label: 'Eggs' },
  { href: '/mating', label: 'Mating' },
] as const;

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 z-40 flex h-screen w-[var(--sidebar-width)] min-w-0 flex-col border-r border-[var(--border-strong)] bg-[var(--surface)]">
      <div className="flex h-[4.5rem] shrink-0 items-center border-b border-[var(--border)] px-5">
        <div className="min-w-0">
          <div className="font-display truncate text-lg font-semibold text-[var(--verdant-deep)]">
            Umpisadev
          </div>
          <div className="font-mono-stat truncate text-[10px] uppercase tracking-[0.12em] text-[var(--smoke)]">
            Breeding ledger
          </div>
        </div>
      </div>

      <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-4">
        <p className="mb-2 px-2 font-mono-stat text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--smoke)]">
          Codex
        </p>
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group relative flex min-w-0 items-center rounded-[var(--radius)] px-3 py-2.5 text-sm transition focus-visible:shadow-[var(--focus-ring)] ${
                active
                  ? 'bg-[var(--verdant)] pr-8 font-medium text-[var(--parchment)]'
                  : 'text-[var(--ink)] hover:bg-[var(--primary-soft)]'
              }`}
            >
              {active ? (
                <span
                  className="seal-dot absolute top-1/2 right-3 -translate-y-1/2 animate-[seal-glow_3s_ease-in-out_infinite] motion-reduce:animate-none"
                  aria-hidden
                />
              ) : null}
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-[var(--border)] p-4">
        <button
          type="button"
          onClick={() => {
            clearToken();
            window.location.href = '/login';
          }}
          className="w-full rounded-[var(--radius)] px-3 py-2.5 text-left text-sm font-medium text-[var(--smoke)] transition hover:bg-[var(--primary-soft)] hover:text-[var(--ink)] focus-visible:shadow-[var(--focus-ring)]"
        >
          Close ledger
        </button>
      </div>
    </aside>
  );
}
