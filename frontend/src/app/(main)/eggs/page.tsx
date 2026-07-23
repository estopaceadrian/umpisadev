'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/PageHeader';
import { EmptyState } from '@/components/EmptyState';
import { EggTracker } from '@/components/EggTracker';
import { useEggs } from '@/hooks/useEggs';
import { Alert, Button, Spinner } from '@/ui';

export default function EggsPage() {
  const router = useRouter();
  const { eggs, error, loading, reload } = useEggs();

  const handleReady = useCallback(() => {
    void reload();
  }, [reload]);

  return (
    <>
      <PageHeader
        title="Eggs"
        description="Incubating clutches and gilt seal countdowns."
        actions={
          <Button variant="secondary" onClick={reload}>
            Refresh
          </Button>
        }
      />

      <div className="grid w-full min-w-0 gap-5">
        {error ? <Alert variant="error">{error}</Alert> : null}

        {loading ? (
          <Spinner label="Reading the clutch…" />
        ) : eggs.length === 0 ? (
          <EmptyState
            title="No eggs in the ledger"
            description="Seal a pairing to begin incubation."
            actionLabel="Go to mating"
            onAction={() => router.push('/mating')}
          />
        ) : (
          <div className="grid w-full min-w-0 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {eggs.map((egg) => (
              <EggTracker key={egg.id} egg={egg} onReady={handleReady} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
