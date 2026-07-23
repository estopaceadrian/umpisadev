import { PrismaClient, Prisma } from '@prisma/client';
import { GraphQLError } from 'graphql';
import type { DragonInput, DragonUpdateInput } from './dragon.types';
import { DRAGON } from './dragon.constants';
import { getOrSetCache, invalidateCache } from 'src/lib/cache';
import { requireIso, toIso } from 'src/lib/serialize';
import { parseTraits, randomTraits, type DragonTrait } from './dragon.traits';

const prisma = new PrismaClient();

type ParentRef = { id: string; name: string } | null | undefined;

type DragonRecord = {
  id: string;
  name: string;
  isPublic: boolean;
  saleValue: number;
  sireValue: number;
  birthdate: Date;
  generationId: number | null;
  ownerId: string;
  traits?: Prisma.JsonValue | null;
  parentAId?: string | null;
  parentBId?: string | null;
  parentA?: ParentRef;
  parentB?: ParentRef;
  createdAt: Date;
  updatedAt: Date | null;
};

const parentSelect = { select: { id: true, name: true } } as const;

export function serializeDragon(dragon: DragonRecord) {
  return {
    id: dragon.id,
    name: dragon.name,
    isPublic: dragon.isPublic,
    saleValue: dragon.saleValue,
    sireValue: dragon.sireValue,
    birthdate: requireIso(dragon.birthdate),
    generationId: dragon.generationId,
    ownerId: dragon.ownerId,
    traits: parseTraits(dragon.traits),
    parentA: dragon.parentA ? { id: dragon.parentA.id, name: dragon.parentA.name } : null,
    parentB: dragon.parentB ? { id: dragon.parentB.id, name: dragon.parentB.name } : null,
    createdAt: requireIso(dragon.createdAt),
    updatedAt: toIso(dragon.updatedAt),
  };
}

function ensureCreateDragonInput(input: DragonInput) {
  if (typeof input.name !== 'string' || input.name.trim().length === 0) {
    throw new GraphQLError('Dragon name is required');
  }
  if (input.name.length > DRAGON.MAX_NAME_LENGTH) {
    throw new GraphQLError(`Dragon name must be ${DRAGON.MAX_NAME_LENGTH} characters or fewer`);
  }
  if (typeof input.ownerId !== 'string' || input.ownerId.trim().length === 0) {
    throw new GraphQLError('Owner is required');
  }
}

async function countDragonsByOwner(ownerId: string) {
  return prisma.dragon.count({ where: { ownerId } });
}

export async function createDragon(
  input: DragonInput & {
    traits?: DragonTrait[];
    parentAId?: string | null;
    parentBId?: string | null;
  },
) {
  ensureCreateDragonInput(input);

  const currentCount = await countDragonsByOwner(input.ownerId);
  if (currentCount >= DRAGON.MAX_PER_USER) {
    throw new GraphQLError(`Maximum ${DRAGON.MAX_PER_USER} dragons per user`, {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }

  const traits = input.traits ?? randomTraits();

  const dragon = await prisma.dragon.create({
    data: {
      name: input.name.trim(),
      ownerId: input.ownerId,
      isPublic: input.isPublic ?? false,
      saleValue: input.saleValue ?? 0,
      sireValue: input.sireValue ?? 0,
      generationId: input.generationId ?? undefined,
      traits: traits as Prisma.InputJsonValue,
      parentAId: input.parentAId ?? undefined,
      parentBId: input.parentBId ?? undefined,
    },
    include: {
      parentA: parentSelect,
      parentB: parentSelect,
    },
  });
  return serializeDragon(dragon);
}

export async function findDragonsByOwner(ownerId: string) {
  const dragons = await prisma.dragon.findMany({
    where: { ownerId },
    orderBy: { createdAt: 'desc' },
    include: {
      parentA: parentSelect,
      parentB: parentSelect,
    },
  });
  return dragons.map(serializeDragon);
}

export async function findPublicDragons() {
  const dragons = await prisma.dragon.findMany({
    where: { isPublic: true },
    orderBy: { createdAt: 'desc' },
    include: {
      parentA: parentSelect,
      parentB: parentSelect,
    },
  });
  return dragons.map(serializeDragon);
}

export async function findDragonById(id: string) {
  invalidateCache(`dragon:${id}`);
  const dragon = await prisma.dragon.findUnique({
    where: { id },
    include: {
      parentA: parentSelect,
      parentB: parentSelect,
    },
  });
  return dragon ? serializeDragon(dragon) : null;
}

export async function updateDragon(id: string, data: DragonUpdateInput) {
  if (data.name !== undefined && (typeof data.name !== 'string' || data.name.trim().length === 0)) {
    throw new GraphQLError('Dragon name cannot be empty');
  }
  if (data.name !== undefined && data.name.length > DRAGON.MAX_NAME_LENGTH) {
    throw new GraphQLError(`Dragon name must be ${DRAGON.MAX_NAME_LENGTH} characters or fewer`);
  }

  const dragon = await prisma.dragon.update({
    where: { id },
    data: {
      name: data.name?.trim(),
      isPublic: data.isPublic,
      saleValue: data.saleValue,
      sireValue: data.sireValue,
      generationId: data.generationId,
    },
    include: {
      parentA: parentSelect,
      parentB: parentSelect,
    },
  });
  invalidateCache(`dragon:${id}`);
  return serializeDragon(dragon);
}

export async function deleteDragon(id: string) {
  invalidateCache(`dragon:${id}`);
  return prisma.dragon.delete({ where: { id } });
}
