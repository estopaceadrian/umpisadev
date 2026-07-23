import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '@/ui/Button';
import { Alert } from '@/ui/Alert';
import { HatchRing } from '@/ui/HatchRing';
import { PageHeader } from '@/components/PageHeader';

describe('Button', () => {
  it('renders children and handles clicks', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Record dragon</Button>);
    await user.click(screen.getByRole('button', { name: 'Record dragon' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('respects disabled state', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Create
      </Button>,
    );
    await user.click(screen.getByRole('button', { name: 'Create' }));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('Alert', () => {
  it('exposes alert role for errors', () => {
    render(<Alert variant="error">Maximum 5 dragons per user</Alert>);
    expect(screen.getByRole('alert')).toHaveTextContent('Maximum 5 dragons per user');
  });
});

describe('HatchRing', () => {
  it('exposes the countdown label accessibly', () => {
    render(<HatchRing progress={0.5} label="01:30" />);
    expect(screen.getByRole('img', { name: '01:30' })).toBeInTheDocument();
    expect(screen.getByText('01:30')).toBeInTheDocument();
  });
});

describe('PageHeader', () => {
  it('renders title, description, and actions', () => {
    const { getByRole, getByText } = render(
      <PageHeader
        title="Dragons"
        description="Bestiary entries for your collection."
        actions={<button type="button">Record dragon</button>}
      />,
    );
    expect(getByRole('heading', { name: 'Dragons' })).toBeInTheDocument();
    expect(getByText('Bestiary entries for your collection.')).toBeInTheDocument();
    expect(getByRole('button', { name: 'Record dragon' })).toBeInTheDocument();
  });
});
