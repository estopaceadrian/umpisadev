import { describe, test, expect, beforeAll, afterAll } from 'vitest';
import { startServer, createApp } from 'src/server';
import { request, uniqueEmail } from './support';

describe('dragon module', () => {
  let base: { url: URL; token: string };

  beforeAll(async () => {
    const started = await startServer(4012);
    base = { url: new URL(`http://localhost:${started.port}/graphql`), token: '' };
  });

  afterAll(async () => {
    const server = (createApp() as ReturnType<typeof import('express').express>).listen(4012, () => {});
    server.close();
  });

  test('createDragon succeeds', async () => {
    const email = uniqueEmail();
    const signup = await request(base.url, {
      query: `mutation { signup(email: "${email}", password: "secret123", name: "Adrian") { token } }`,
    });
    base.token = (signup.data as { data?: { signup?: { token?: string } } }).data?.signup?.token ?? '';

    const res = await request(
      base.url,
      { query: `mutation { createDragon(name: "Spark", isPublic: true, saleValue: 1000, sireValue: 10, generationId: 1) { id name isPublic saleValue sireValue generationId } }` },
      { Authorization: `Bearer ${base.token}` }
    );
    expect(res.status).toBe(200);
    expect((res.data as { data?: { createDragon?: { name?: string } } }).data?.createDragon?.name).toBe('Spark');
  });

  test('dragons returns user dragons only', async () => {
    const email = uniqueEmail();
    const signup = await request(base.url, {
      query: `mutation { signup(email: "${email}", password: "secret123", name: "Adrian") { token } }`,
    });
    const token = (signup.data as { data?: { signup?: { token?: string } } }).data?.signup?.token ?? '';

    await request(
      base.url,
      { query: `mutation { createDragon(name: "Ember", isPublic: true) { id } }` },
      { Authorization: `Bearer ${token}` }
    );
    await request(
      base.url,
      { query: `mutation { createDragon(name: "Flare", isPublic: true) { id } }` },
      { Authorization: `Bearer ${token}` }
    );

    const res = await request(
      base.url,
      { query: '{ dragons { name isPublic } }' },
      { Authorization: `Bearer ${token}` }
    );
    expect(res.status).toBe(200);
    const dragons = (res.data as { data?: { dragons?: Array<{ name?: string; isPublic?: boolean }> } }).data?.dragons ?? [];
    expect(dragons.map((d) => d.name).sort()).toEqual(['Ember', 'Flare']);
  });
});
