'use client';

import { useEffect } from 'react';
import type { ReactNode } from 'react';

export type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children?: ReactNode;
};

export function Modal({ isOpen, onClose, title, children }: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--ink)]/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-md rounded-[var(--radius)] border border-[var(--border-strong)] bg-[var(--surface-raised)] p-6 shadow-[var(--shadow-md)]"
        onClick={(event) => event.stopPropagation()}
      >
        {title ? (
          <div className="mb-5 flex items-start justify-between gap-4">
            <h2 className="font-display text-xl font-semibold text-[var(--ink)]">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius)] text-xl leading-none text-[var(--smoke)] transition hover:bg-[var(--primary-soft)] hover:text-[var(--ink)] focus-visible:shadow-[var(--focus-ring)]"
              aria-label="Close"
            >
              ×
            </button>
          </div>
        ) : null}
        <div className="ledger-rule mb-5" />
        {children}
      </div>
    </div>
  );
}
