export const RATE_LIMIT = {
  MAX: 120,
  WINDOW_SECONDS: 60,
} as const;

export const AUTH = {
  JWT_EXPIRES_IN: '1d',
  PASSWORD_HASH_ITERATIONS: 100000,
  PASSWORD_HASH_KEY_LENGTH: 64,
  PASSWORD_HASH_DIGEST: 'sha512' as const,
} as const;
