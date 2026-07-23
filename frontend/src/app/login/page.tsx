'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Alert, Button, Card, TextField } from '@/ui';

export default function LoginPage() {
  const router = useRouter();
  const { login, signup, error, setError } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const user =
        mode === 'login'
          ? await login(email, password)
          : await signup(email, password, name);
      if (user) router.replace('/dashboard');
    } catch {
      setError('Network error — is the backend running on :4000?');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="grid w-full max-w-md gap-6">
        <div className="space-y-2 text-center">
          <p className="font-display text-3xl font-semibold text-[var(--verdant-deep)]">Umpisadev</p>
          <p className="font-mono-stat text-[10px] uppercase tracking-[0.2em] text-[var(--smoke)]">
            Dragon breeding ledger
          </p>
        </div>

        <Card className="grid gap-6" padding="lg">
          <div className="space-y-1">
            <h1 className="font-display text-2xl font-semibold text-[var(--ink)]">
              {mode === 'login' ? 'Open the ledger' : 'Claim a keeper name'}
            </h1>
            <p className="text-sm text-[var(--smoke)]">
              {mode === 'login'
                ? 'Sign in to tend dragons, eggs, and pairings.'
                : 'Create an account to begin your collection.'}
            </p>
          </div>

          <div className="ledger-rule" />

          <form onSubmit={handleSubmit} className="grid gap-4">
            {mode === 'signup' ? (
              <TextField
                label="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                fullWidth
                required
              />
            ) : null}
            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              fullWidth
              required
            />
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              required
            />

            {error ? <Alert variant="error">{error}</Alert> : null}

            <div className="grid gap-2.5 pt-1">
              <Button type="submit" disabled={loading} fullWidth>
                {loading ? 'Please wait…' : mode === 'login' ? 'Enter' : 'Create account'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                fullWidth
                onClick={() => {
                  setMode((m) => (m === 'login' ? 'signup' : 'login'));
                  setError(null);
                }}
              >
                {mode === 'login' ? 'Need an account? Sign up' : 'Have an account? Enter'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </main>
  );
}
