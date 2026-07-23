import { describe, test, expect, vi } from 'vitest';
import { getOrSetCache } from 'src/lib/cache';

describe('cache', () => {
  test('returns fresh value on miss', async () => {
    const fetchFn = vi.fn(async () => 'fresh');
    const result = await getOrSetCache('miss', 2, fetchFn);
    expect(result).toBe('fresh');
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  test('returns cached value on hit', async () => {
    const fetchFn = vi.fn(async () => 'fresh');
    await getOrSetCache('hit', 2, fetchFn);
    const result = await getOrSetCache('hit', 2, fetchFn);
    expect(result).toBe('fresh');
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  test('returns fresh value after TTL expires', async () => {
    const fetchFn = vi.fn(async () => 'fresh');
    await getOrSetCache('expire', 0, fetchFn);
    const result = await getOrSetCache('expire', 0, fetchFn);
    expect(result).toBe('fresh');
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });
});
