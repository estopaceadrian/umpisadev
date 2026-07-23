const cache = new Map<string, { value: unknown; expiresAt: number }>();

export async function getOrSetCache<T>(
  key: string,
  ttlSeconds: number,
  fetchFn: () => Promise<T>
): Promise<T> {
  const cached = cache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value as T;
  }

  const fresh = await fetchFn();
  cache.set(key, { value: fresh, expiresAt: Date.now() + ttlSeconds * 1000 });
  return fresh;
}

export function invalidateCache(key: string): void {
  cache.delete(key);
}
