'use client';

import { useCallback, useEffect, useState } from 'react';
import { gql } from '@/services/api';
import {
  MARK_NOTIFICATION_READ_MUTATION,
  MY_NOTIFICATIONS_QUERY,
} from '@/services/notification.queries';
import type { Notification } from '@/types';

export function useNotifications() {
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await gql<{ myNotifications: Notification[] }>(MY_NOTIFICATIONS_QUERY);
      if (res.errors?.length) {
        setError(res.errors[0]?.message || 'Failed to load notifications');
        return;
      }
      setItems(res.data?.myNotifications || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const markRead = useCallback(async (id: string) => {
    const res = await gql<{ markNotificationRead: { id: string; read: boolean } }>(
      MARK_NOTIFICATION_READ_MUTATION,
      { id },
    );
    if (res.errors?.length) return;
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const unread = items.filter((n) => !n.read).length;

  return { items, loading, error, unread, reload, markRead };
}
