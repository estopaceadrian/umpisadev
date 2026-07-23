'use client';

import { useState } from 'react';
import { useDragons } from '@/hooks/useDragons';
import { DragonCard } from '@/components/DragonCard';
import { EmptyState } from '@/components/EmptyState';
import { PageHeader } from '@/components/PageHeader';
import { Alert, Button, Modal, Spinner, TextField } from '@/ui';
import type { Dragon } from '@/types';

export function DragonList() {
  const { dragons, loading, error, loadDragons, createDragon, updateDragon, deleteDragon } =
    useDragons();
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Dragon | null>(null);
  const [name, setName] = useState('');
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function openCreate() {
    setName('');
    setFormError('');
    setCreateOpen(true);
  }

  function openEdit(dragon: Dragon) {
    setEditing(dragon);
    setName(dragon.name);
    setFormError('');
  }

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setFormError('Name is required');
      return;
    }
    setBusy(true);
    setFormError('');
    try {
      await createDragon({ name: trimmed });
      // Close on success or server/validation error so the page alert is visible.
      setName('');
      setCreateOpen(false);
    } finally {
      setBusy(false);
    }
  }

  async function handleEdit(event: React.FormEvent) {
    event.preventDefault();
    if (!editing) return;
    const trimmed = name.trim();
    if (!trimmed) {
      setFormError('Name is required');
      return;
    }
    setBusy(true);
    setFormError('');
    try {
      await updateDragon(editing.id, { name: trimmed });
      setEditing(null);
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deletingId) return;
    setBusy(true);
    try {
      await deleteDragon(deletingId);
    } finally {
      setBusy(false);
      setDeletingId(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Dragons"
        description="Bestiary entries for your collection."
        actions={<Button onClick={openCreate}>Record dragon</Button>}
      />

      <div className="grid w-full min-w-0 gap-5">
        {error ? <Alert variant="error">{error.message}</Alert> : null}

        {loading ? (
          <Spinner label="Turning pages…" />
        ) : dragons.length === 0 ? (
          <EmptyState
            title="The bestiary is empty"
            description="Record your first dragon to begin the ledger."
            actionLabel="Record dragon"
            onAction={openCreate}
          />
        ) : (
          <div className="grid w-full min-w-0 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {dragons.map((dragon) => (
              <DragonCard
                key={dragon.id}
                dragon={dragon}
                onEdit={openEdit}
                onDelete={setDeletingId}
              />
            ))}
          </div>
        )}

        {error && !loading ? (
          <div>
            <Button variant="secondary" onClick={loadDragons}>
              Retry
            </Button>
          </div>
        ) : null}
      </div>

      <Modal
        isOpen={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setFormError('');
        }}
        title="Create dragon"
      >
        <form onSubmit={handleCreate} className="grid gap-5">
          <TextField
            label="Name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setFormError('');
            }}
            error={formError}
            fullWidth
            required
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? 'Creating…' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={!!editing}
        onClose={() => {
          setEditing(null);
          setFormError('');
        }}
        title="Edit dragon"
      >
        <form onSubmit={handleEdit} className="grid gap-5">
          <TextField
            label="Name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setFormError('');
            }}
            error={formError}
            fullWidth
            required
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? 'Saving…' : 'Save'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!deletingId} onClose={() => setDeletingId(null)} title="Delete dragon">
        <p className="text-sm leading-relaxed text-[var(--muted)]">
          This removes the dragon from your collection. This cannot be undone.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setDeletingId(null)} disabled={busy}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDelete} disabled={busy}>
            {busy ? 'Deleting…' : 'Delete'}
          </Button>
        </div>
      </Modal>
    </>
  );
}
