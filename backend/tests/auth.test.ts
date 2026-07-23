import { describe, test, expect, beforeAll, afterAll } from 'vitest';
import { startServer, createApp } from 'src/server';
import { request, uniqueEmail } from './support';

describe('auth module', () => {
  let base: { url: URL; token: string };

  beforeAll(async () => {
    const started = await startServer(4010);
    base = { url: new URL(`http://localhost:${started.port}/graphql`), token: '' };
  });

  afterAll(async () => {
    const server = (createApp() as ReturnType<typeof import('express').express>).listen(4010, () => {});
    server.close();
  });

  test('signup succeeds with email and password', async () => {
    const email = uniqueEmail();
    const res = await request(
      base.url,
      { query: `mutation { signup(email: "${email}", password: "secret123", name: "Adrian", birthday: "2000-01-01") { token user { id email name } } }` }
    );
    expect(res.status).toBe(200);
    expect((res.data as { data?: { signup?: { user?: { email?: string } } } }).data?.signup?.user?.email).toBe(email);
    base.token = (res.data as { data?: { signup?: { token?: string } } }).data?.signup?.token ?? '';
  });

  test('login succeeds', async () => {
    const email = uniqueEmail();
    await request(base.url, {
      query: `mutation { signup(email: "${email}", password: "secret123", name: "Adrian") { token } }`,
    });
    const res = await request(base.url, {
      query: `mutation { login(email: "${email}", password: "secret123") { token user { email } } }`,
    });
    expect(res.status).toBe(200);
    expect((res.data as { data?: { login?: { user?: { email?: string } } } }).data?.login?.user?.email).toBe(email);
  });

  test('login fails with wrong password', async () => {
    const email = uniqueEmail();
    await request(base.url, {
      query: `mutation { signup(email: "${email}", password: "secret123", name: "Adrian") { token } }`,
    });
    const res = await request(base.url, {
      query: `mutation { login(email: "${email}", password: "wrong") { token } }`,
    });
    expect((res.data as { errors?: Array<{ message?: string }> }).errors?.some((e) => /Invalid email or password/.test(e.message ?? ''))).toBe(true);
  });

  test('me returns current user with token', async () => {
    const email = uniqueEmail();
    const signup = await request(base.url, {
      query: `mutation { signup(email: "${email}", password: "secret123", name: "Adrian") { token } }`,
    });
    const token = (signup.data as { data?: { signup?: { token?: string } } }).data?.signup?.token ?? '';
    const res = await request(
      base.url,
      { query: '{ me { id email name birthday } }' },
      { Authorization: `Bearer ${token}` }
    );
    expect(res.status).toBe(200);
    expect((res.data as { data?: { me?: { email?: string } } }).data?.me?.email).toBe(email);
  });

  test('me returns null without token', async () => {
    const res = await request(base.url, { query: '{ me { id email name } }' });
    expect(res.status).toBe(200);
    expect((res.data as { data?: { me?: null } }).data?.me).toBeNull();
  });
});
