'use client';

import Link from 'next/link';
import { PageHeader } from '@/components/PageHeader';
import { NotificationBell } from '@/components/NotificationBell';
import { useAuth } from '@/hooks/useAuth';
import { useDragons } from '@/hooks/useDragons';
import { useEggs } from '@/hooks/useEggs';
import { Alert, Card, Spinner } from '@/ui';

const LINKS = [
  {
    href: '/dragons',
    title: 'Dragons',
    description: 'Record beasts, rename them, and read their traits.',
  },
  {
    href: '/mating',
    title: 'Mating',
    description: 'Seal a pairing and begin incubation.',
  },
  {
    href: '/eggs',
    title: 'Eggs',
    description: 'Watch the gilt ring until an egg hatches.',
  },
] as const;

export default function DashboardPage() {
  const { user, loading, error } = useAuth({ loadMe: true });
  const { dragons } = useDragons();
  const { eggs } = useEggs();
  const incubating = eggs.filter((e) => e.status === 'INCUBATING').length;

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Keeper overview for your bestiary and clutch."
        actions={<NotificationBell />}
      />

      <div className="grid w-full min-w-0 gap-6">
        {loading ? <Spinner /> : null}
        {error ? <Alert variant="error">{error}</Alert> : null}

        {user ? (
          <Card padding="lg" className="space-y-4">
            <div className="min-w-0 space-y-1">
              <p className="font-mono-stat text-[10px] uppercase tracking-[0.12em] text-[var(--smoke)]">
                Keeper
              </p>
              <p className="font-display text-xl font-semibold text-[var(--ink)] sm:text-2xl">
                Welcome, {user.name || user.email}
              </p>
              <p className="truncate text-sm text-[var(--smoke)]">{user.email}</p>
            </div>
            <div className="ledger-rule" />
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="min-w-0">
                <p className="font-mono-stat text-[10px] uppercase tracking-[0.12em] text-[var(--smoke)]">
                  Dragons
                </p>
                <p className="font-mono-stat mt-1 text-2xl font-semibold text-[var(--verdant)]">
                  {String(dragons.length).padStart(2, '0')}
                </p>
              </div>
              <div className="min-w-0">
                <p className="font-mono-stat text-[10px] uppercase tracking-[0.12em] text-[var(--smoke)]">
                  Eggs
                </p>
                <p className="font-mono-stat mt-1 text-2xl font-semibold text-[var(--verdant)]">
                  {String(eggs.length).padStart(2, '0')}
                </p>
              </div>
              <div className="col-span-2 min-w-0 sm:col-span-1">
                <p className="font-mono-stat text-[10px] uppercase tracking-[0.12em] text-[var(--smoke)]">
                  Incubating
                </p>
                <p className="font-mono-stat mt-1 text-2xl font-semibold text-[var(--gilt)]">
                  {String(incubating).padStart(2, '0')}
                </p>
              </div>
            </div>
          </Card>
        ) : null}

        <section className="grid w-full min-w-0 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group block min-w-0 focus-visible:rounded-[var(--radius)] focus-visible:shadow-[var(--focus-ring)]"
            >
              <Card
                padding="lg"
                className="h-full transition group-hover:border-[var(--gilt)] group-hover:shadow-[var(--shadow-md)]"
              >
                <div className="mb-3 flex min-w-0 items-center gap-2">
                  <span className="seal-dot opacity-70 transition group-hover:opacity-100" aria-hidden />
                  <h2 className="font-display min-w-0 text-lg font-semibold text-[var(--ink)]">
                    {link.title}
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-[var(--smoke)]">{link.description}</p>
                <p className="mt-4 font-mono-stat text-[11px] uppercase tracking-[0.1em] text-[var(--verdant)]">
                  Open ledger →
                </p>
              </Card>
            </Link>
          ))}
        </section>
      </div>
    </>
  );
}
