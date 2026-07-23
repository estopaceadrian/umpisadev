import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearToken, gql, saveToken } from '@/services/api';

describe('gql client', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('posts GraphQL queries and returns JSON data', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: { dragons: [] } }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await gql<{ dragons: unknown[] }>('query { dragons { id } }');
    expect(result.data?.dragons).toEqual([]);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:4000/graphql',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ query: 'query { dragons { id } }', variables: undefined }),
      }),
    );
  });

  it('attaches the bearer token when present', async () => {
    saveToken('test-token');
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: { me: { id: '1' } } }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await gql('query { me { id } }');
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    const headers = init.headers as Record<string, string>;
    expect(headers.Authorization).toBe('Bearer test-token');
  });

  it('returns a friendly error when the backend is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network')));
    const result = await gql('query { me { id } }');
    expect(result.errors?.[0]?.message).toMatch(/Cannot reach GraphQL/);
  });

  it('clears stored tokens', () => {
    saveToken('abc');
    expect(localStorage.getItem('token')).toBe('abc');
    clearToken();
    expect(localStorage.getItem('token')).toBeNull();
  });
});
