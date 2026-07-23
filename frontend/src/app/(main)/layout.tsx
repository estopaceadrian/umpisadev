'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/Sidebar';
import { useAuthGate } from '@/hooks/useAuthGate';
import { Spinner } from '@/ui';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { ready, authed } = useAuthGate();

  useEffect(() => {
    if (!ready) return;
    if (!authed) router.replace('/login');
  }, [ready, authed, router]);

  if (!ready || !authed) {
    return (
      <main className="flex min-h-screen items-center justify-center p-8">
        <Spinner label="Checking the seal…" />
      </main>
    );
  }

  return (
    <div className="grid min-h-screen w-full max-w-full grid-cols-[var(--sidebar-width)_minmax(0,1fr)]">
      <Sidebar />
      <main className="min-w-0 overflow-x-clip">
        <div className="mx-auto w-full max-w-[min(100%,var(--page-max))] px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10">
          {children}
        </div>
      </main>
    </div>
  );
}
