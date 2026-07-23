'use client';

import { useCallback, useEffect, useState } from 'react';
import { gql, saveToken } from '@/services/api';
import { LOGIN_MUTATION, ME_QUERY, SIGNUP_MUTATION } from '@/services/auth.queries';
import type { User } from '@/types';

type AuthPayload = { token: string; user: User };

export function useAuth(options?: { loadMe?: boolean }) {
  const loadMe = options?.loadMe ?? false;
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(loadMe);
  const [error, setError] = useState<string | null>(null);

  const refreshMe = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await gql<{ me?: User | null }>(ME_QUERY);
      if (res.errors?.length) {
        setError(res.errors[0]?.message || 'Session not found');
        setUser(null);
        return null;
      }
      const next = res.data?.me ?? null;
      setUser(next);
      if (!next) setError('Unauthorized');
      return next;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Session not found');
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (loadMe) void refreshMe();
  }, [loadMe, refreshMe]);

  const login = useCallback(async (email: string, password: string) => {
    setError(null);
    const res = await gql<{ login?: AuthPayload }>(LOGIN_MUTATION, { email, password });
    if (res.errors?.length || !res.data?.login?.token) {
      const message = res.errors?.[0]?.message || 'Invalid login';
      setError(message);
      return null;
    }
    saveToken(res.data.login.token);
    setUser(res.data.login.user);
    return res.data.login.user;
  }, []);

  const signup = useCallback(async (email: string, password: string, name: string) => {
    setError(null);
    const res = await gql<{ signup?: AuthPayload }>(SIGNUP_MUTATION, { email, password, name });
    if (res.errors?.length || !res.data?.signup?.token) {
      const message = res.errors?.[0]?.message || 'Signup failed';
      setError(message);
      return null;
    }
    saveToken(res.data.signup.token);
    setUser(res.data.signup.user);
    return res.data.signup.user;
  }, []);

  return { user, loading, error, setError, login, signup };
}
