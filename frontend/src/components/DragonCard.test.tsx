import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DragonCard } from '@/components/DragonCard';
import type { Dragon } from '@/types';

const baseDragon: Dragon = {
  id: 'd1',
  name: 'Emberling',
  birthdate: '2026-07-23T00:00:00.000Z',
  ownerId: 'u1',
  traits: [
    { traitType: 'backgroundColor', traitValue: 'white' },
    { traitType: 'pattern', traitValue: 'plain' },
  ],
  parentA: null,
  parentB: null,
  createdAt: '2026-07-23T14:40:00.000Z',
};

describe('DragonCard', () => {
  it('shows original entry when there are no parents', () => {
    render(<DragonCard dragon={baseDragon} onEdit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText('Emberling')).toBeInTheDocument();
    expect(screen.getByText('Original entry')).toBeInTheDocument();
    expect(screen.getByText('white')).toBeInTheDocument();
    expect(screen.getByText('plain')).toBeInTheDocument();
  });

  it('shows lineage when parents exist', () => {
    render(
      <DragonCard
        dragon={{
          ...baseDragon,
          parentA: { id: 'a', name: 'Alpha' },
          parentB: { id: 'b', name: 'Beta' },
        }}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    expect(screen.getByText(/Alpha/)).toBeInTheDocument();
    expect(screen.getByText(/Beta/)).toBeInTheDocument();
  });

  it('wires edit and delete actions', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    const { getByRole } = render(
      <DragonCard dragon={baseDragon} onEdit={onEdit} onDelete={onDelete} />,
    );
    await user.click(getByRole('button', { name: 'Edit' }));
    await user.click(getByRole('button', { name: 'Delete' }));
    expect(onEdit).toHaveBeenCalledWith(baseDragon);
    expect(onDelete).toHaveBeenCalledWith('d1');
  });
});
