const GRAPHQL_URL = process.env.NEXT_PUBLIC_GRAPHQL_URL || 'http://localhost:4000/graphql';

type GraphQLResponse<T> = {
  data?: T;
  errors?: Array<{ message?: string; extensions?: { code?: string; retryAfter?: number } }>;
};

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

function setToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) localStorage.setItem('token', token);
  else localStorage.removeItem('token');
}

function buildHeaders(overrides: Record<string, string> = {}): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...overrides,
  };

  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  return headers;
}

async function readErrorMessage(res: Response): Promise<string> {
  const text = await res.text();
  try {
    const json = JSON.parse(text) as GraphQLResponse<unknown>;
    const message = json.errors?.[0]?.message;
    if (message) return message;
  } catch {
    // non-JSON body (e.g. Express HTML error page)
  }

  if (res.status === 429) return 'Too many requests. Please wait a moment and try again.';
  if (res.status >= 500) return 'Server error. Please try again.';
  return `HTTP ${res.status}`;
}

export async function gql<T>(
  query: string,
  variables?: Record<string, unknown>,
  options: RequestInit = {},
): Promise<GraphQLResponse<T>> {
  try {
    const res = await fetch(GRAPHQL_URL, {
      method: 'POST',
      headers: buildHeaders(options.headers as Record<string, string>),
      body: JSON.stringify({ query, variables }),
      ...options,
    });

    if (!res.ok) {
      return { errors: [{ message: await readErrorMessage(res) }] };
    }

    return (await res.json()) as GraphQLResponse<T>;
  } catch {
    return {
      errors: [
        {
          message: `Cannot reach GraphQL at ${GRAPHQL_URL}. Is the backend running?`,
        },
      ],
    };
  }
}

export function saveToken(token: string) {
  setToken(token);
}

export function clearToken() {
  setToken(null);
}
