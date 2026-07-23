'use client';

import { useEffect, useRef, useState } from 'react';
import { useNotifications } from '@/hooks/useNotifications';
import { Button } from '@/ui';

export function NotificationBell() {
  const { items, unread, loading, markRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener('mousedown', onPointer);
    return () => window.removeEventListener('mousedown', onPointer);
  }, [open]);

  return (
    <div className="relative" ref={rootRef}>
      <Button variant="secondary" size="small" onClick={() => setOpen((v) => !v)}>
        Alerts
        {unread > 0 ? (
          <span className="font-mono-stat ml-1 text-[var(--ember)]">({unread})</span>
        ) : null}
      </Button>

      {open ? (
        <div className="absolute right-0 z-20 mt-2 w-80 overflow-hidden rounded-[var(--radius)] border border-[var(--border-strong)] bg-[var(--surface-raised)] shadow-[var(--shadow-md)]">
          <div className="border-b border-[var(--border)] px-4 py-3">
            <p className="font-display text-base font-semibold text-[var(--ink)]">Alerts</p>
            <p className="font-mono-stat mt-0.5 text-[10px] uppercase tracking-[0.14em] text-[var(--smoke)]">
              {unread > 0 ? `${unread} unread` : 'All quiet'}
            </p>
          </div>
          {loading ? (
            <p className="px-4 py-6 text-sm text-[var(--smoke)]">Loading…</p>
          ) : items.length === 0 ? (
            <p className="px-4 py-6 text-sm text-[var(--smoke)]">No notices in the ledger.</p>
          ) : (
            <ul className="max-h-72 overflow-auto">
              {items.map((item) => (
                <li
                  key={item.id}
                  className={`border-b border-[var(--border)] px-4 py-3 text-sm last:border-0 ${
                    item.read
                      ? 'text-[var(--smoke)]'
                      : 'bg-[var(--primary-soft)]/40 text-[var(--ink)]'
                  }`}
                >
                  <p className="leading-relaxed">{item.message}</p>
                  {!item.read ? (
                    <button
                      type="button"
                      className="mt-2 font-mono-stat text-[10px] uppercase tracking-[0.12em] text-[var(--verdant)] hover:underline focus-visible:shadow-[var(--focus-ring)]"
                      onClick={() => markRead(item.id)}
                    >
                      Mark read
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
