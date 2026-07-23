import { describe, test, expect, beforeAll, afterAll } from 'vitest';
import { startServer, createApp } from 'src/server';
import { request, uniqueEmail } from './support';

describe('mating module', () => {
  let base: { url: URL; token: string };

  beforeAll(async () => {
    const started = await startServer(4013);
    base = { url: new URL(`http://localhost:${started.port}/graphql`), token: '' };
  });

  afterAll(async () => {
    const server = (createApp() as ReturnType<typeof import('express').express>).listen(4013, () => {});
    server.close();
  });

  test('mateDragons rejects when dragons belong to different owners', async () => {
    const ownerA = uniqueEmail();
    const ownerB = uniqueEmail();

    const signupA = await request(base.url, {
      query: `mutation { signup(email: "${ownerA}", password: "secret123", name: "Adrian") { token } }`,
    });
    const tokenA = (signupA.data as { data?: { signup?: { token?: string } } }).data?.signup?.token ?? '';

    const signupB = await request(base.url, {
      query: `mutation { signup(email: "${ownerB}", password: "secret123", name: "Adrian") { token } }`,
    });
    const tokenB = (signupB.data as { data?: { signup?: { token?: string } } }).data?.signup?.token ?? '';

    const dragonA = await request(
      base.url,
      { query: `mutation { createDragon(name: "Alpha", isPublic: true) { id } }` },
      { Authorization: `Bearer ${tokenA}` }
    );
    const dragonB = await request(
      base.url,
      { query: `mutation { createDragon(name: "Beta", isPublic: true) { id } }` },
      { Authorization: `Bearer ${tokenB}` }
    );

    const idA = (dragonA.data as { data?: { createDragon?: { id?: string } } }).data?.createDragon?.id;
    const idB = (dragonB.data as { data?: { createDragon?: { id?: string } } }).data?.createDragon?.id;

    const res = await request(
      base.url,
      { query: `mutation { mateDragons(dragonAId: "${idA}", dragonBId: "${idB}") { id } }` },
      { Authorization: `Bearer ${tokenA}` }
    );

    expect(res.status).toBe(200);
    expect((res.data as { errors?: Array<{ message?: string }> }).errors?.at(0)?.message).toMatch(/Both dragons must belong to you/);
  });
});
