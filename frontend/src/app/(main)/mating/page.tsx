'use client';

import { PageHeader } from '@/components/PageHeader';
import { MatingForm } from '@/components/MatingForm';

export default function MatingPage() {
  return (
    <>
      <PageHeader
        title="Mating"
        description="Choose two dragons and seal the pairing to incubate an egg."
      />
      <MatingForm />
    </>
  );
}
