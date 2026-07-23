import type { Request, Response, NextFunction } from 'express';

type RateLimitEntry = { count: number; resetAt: number };

const store = new Map<string, RateLimitEntry>();

type RateLimitOptions = {
  max: number;
  windowSeconds: number;
  identifier?: (req: Request) => string;
};

function defaultIdentifier(req: Request): string {
  const auth = req.headers?.authorization;
  if (typeof auth === 'string' && auth.length > 0) return `auth:${auth}`;
  const forwarded = req.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return `ip:${forwarded.split(',')[0]?.trim()}`;
  }
  return `ip:${req.ip || req.socket?.remoteAddress || 'anon'}`;
}

export function rateLimitMiddleware(options: RateLimitOptions) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = (options.identifier ?? defaultIdentifier)(req);
    const now = Date.now();
    let entry = store.get(key);

    if (!entry || entry.resetAt <= now) {
      entry = { count: 1, resetAt: now + options.windowSeconds * 1000 };
      store.set(key, entry);
      return next();
    }

    if (entry.count >= options.max) {
      const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfter));
      return res.status(429).json({
        errors: [
          {
            message: 'Too many requests. Please try again later.',
            extensions: { code: 'RATE_LIMITED', retryAfter },
          },
        ],
      });
    }

    entry.count += 1;
    return next();
  };
}
