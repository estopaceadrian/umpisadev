import { describe, test, expect } from 'vitest';
import { rateLimitMiddleware } from 'src/lib/rateLimit';

function mockReq(id: string) {
  return {
    headers: { authorization: `Bearer ${id}` },
    ip: '127.0.0.1',
    socket: { remoteAddress: '127.0.0.1' },
  } as never;
}

function mockRes() {
  const res = {
    statusCode: 200,
    body: null as unknown,
    setHeader() {
      return res;
    },
    status(code: number) {
      res.statusCode = code;
      return res;
    },
    json(payload: unknown) {
      res.body = payload;
      return res;
    },
  };
  return res;
}

describe('rate-limit middleware', () => {
  test('allows requests under the limit', () => {
    const middleware = rateLimitMiddleware({
      max: 2,
      windowSeconds: 60,
      identifier: () => 'unit-under-limit',
    });
    const next = () => undefined;
    middleware(mockReq('a'), mockRes() as never, next);
  });

  test('blocks requests over the limit with 429 JSON', () => {
    const middleware = rateLimitMiddleware({
      max: 1,
      windowSeconds: 60,
      identifier: () => 'unit-over-limit',
    });
    const next = () => undefined;
    const res1 = mockRes();
    middleware(mockReq('b'), res1 as never, next);
    expect(res1.statusCode).toBe(200);

    const res2 = mockRes();
    let nextCalled = false;
    middleware(mockReq('b'), res2 as never, () => {
      nextCalled = true;
    });
    expect(nextCalled).toBe(false);
    expect(res2.statusCode).toBe(429);
    expect(res2.body).toMatchObject({
      errors: [{ extensions: { code: 'RATE_LIMITED' } }],
    });
  });

  test('isolates clients by identifier', () => {
    const middleware = rateLimitMiddleware({ max: 1, windowSeconds: 60 });
    const next = () => undefined;

    const resA = mockRes();
    middleware(mockReq('client-a'), resA as never, next);
    expect(resA.statusCode).toBe(200);

    const resB = mockRes();
    middleware(mockReq('client-b'), resB as never, next);
    expect(resB.statusCode).toBe(200);
  });
});
