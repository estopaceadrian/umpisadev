import { PrismaClient } from '@prisma/client';
import * as crypto from 'crypto';
import { AUTH } from 'src/lib/constants';

const prisma = new PrismaClient();

function hash(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, AUTH.PASSWORD_HASH_ITERATIONS, AUTH.PASSWORD_HASH_KEY_LENGTH, AUTH.PASSWORD_HASH_DIGEST).toString('hex');
  return `pbkdf2_sha512$${AUTH.PASSWORD_HASH_ITERATIONS}$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const parts = stored.split('$');
  const iter = Number.parseInt(parts[1] || String(AUTH.PASSWORD_HASH_ITERATIONS), 10);
  const salt = parts[2];
  const expected = parts[3];
  if (!salt || !expected) return false;
  const actual = crypto
    .pbkdf2Sync(password, salt, iter, AUTH.PASSWORD_HASH_KEY_LENGTH, AUTH.PASSWORD_HASH_DIGEST)
    .toString('hex');
  return actual === expected;
}

export async function createUser({ email, name, birthday, password }: { email: string; name: string; birthday?: string; password: string }) {
  const passwordHash = hash(password);
  const user = await prisma.user.create({
    data: {
      email,
      name,
      birthday,
      passwordHash,
    },
  });
  return user;
}

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

export async function findUserById(id: string) {
  return prisma.user.findUnique({ where: { id } });
}

export async function updateUser({
  id,
  name,
  email,
  birthday,
}: { id: string; name?: string; email?: string; birthday?: string }) {
  const data: Record<string, unknown> = {};
  if (name !== undefined) data.name = name;
  if (email !== undefined) data.email = email;
  if (birthday !== undefined) data.birthday = birthday || null;

  const user = await prisma.user.update({
    where: { id },
    data,
  });
  return user;
}

export async function deleteUser(id: string) {
  return prisma.user.delete({ where: { id } });
}

export function serializeUser(user: { birthday?: string | Date | null; createdAt: Date; updatedAt?: Date | null; passwordHash?: string; [key: string]: unknown }) {
  const { passwordHash, ...rest } = user;
  return {
    ...rest,
    birthday: user.birthday ? (user.birthday instanceof Date ? user.birthday.toISOString() : String(user.birthday)) : null,
    createdAt: (user.createdAt as Date).toISOString(),
    updatedAt: user.updatedAt ? (user.updatedAt as Date).toISOString() : null,
  } as unknown as typeof rest;
}
