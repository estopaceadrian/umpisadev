import { describe, test, expect, beforeAll, afterAll } from 'vitest';
import { startServer, createApp } from 'src/server';
import { request, uniqueEmail } from './support';

describe('user module', () => {
  let base: { url: URL; token: string };

  beforeAll(async () => {
    const started = await startServer(4011);
    base = { url: new URL(`http://localhost:${started.port}/graphql`), token: '' };
  });

  afterAll(async () => {
    const server = (createApp() as ReturnType<typeof import('express').express>).listen(4011, () => {});
    server.close();
  });

  test('updateUser succeeds for self', async () => {
    const email = uniqueEmail();
    const signup = await request(base.url, {
      query: `mutation { signup(email: "${email}", password: "secret123", name: "Adrian") { token user { id } } }`,
    });
    const token = (signup.data as { data?: { signup?: { token?: string } } }).data?.signup?.token ?? '';
    const id = (signup.data as { data?: { signup?: { user?: { id?: string } } } }).data?.signup?.user?.id as string;

    const res = await request(
      base.url,
      { query: `mutation { updateUser(id: "${id}", name: "Adrian Updated") { id name email birthday } }` },
      { Authorization: `Bearer ${token}` }
    );
    expect(res.status).toBe(200);
    expect((res.data as { data?: { updateUser?: { name?: string } } }).data?.updateUser?.name).toBe('Adrian Updated');
  });

  test('user returns user by id', async () => {
    const email = uniqueEmail();
    const signup = await request(base.url, {
      query: `mutation { signup(email: "${email}", password: "secret123", name: "Adrian") { token user { id } } }`,
    });
    const token = (signup.data as { data?: { signup?: { token?: string } } }).data?.signup?.token ?? '';
    const id = (signup.data as { data?: { signup?: { user?: { id?: string } } } }).data?.signup?.user?.id as string;

    const res = await request(
      base.url,
      { query: `query { user(id: "${id}") { id name } }` },
      { Authorization: `Bearer ${token}` }
    );
    expect(res.status).toBe(200);
    expect((res.data as { data?: { user?: { id?: string } } }).data?.user?.id).toBe(id);
  });
});
