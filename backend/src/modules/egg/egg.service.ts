import { PrismaClient, Prisma } from '@prisma/client';
import { GraphQLError } from 'graphql';
import { getOrSetCache, invalidateCache } from 'src/lib/cache';
import { requireIso, toIso } from 'src/lib/serialize';
import { serializeDragon } from 'src/modules/dragon/dragon.service';
import {
  breedTraits,
  parseTraits,
  randomTraits,
  type DragonTrait,
} from 'src/modules/dragon/dragon.traits';
import { createNotification } from 'src/modules/notification/notification.service';
import { EGG } from './egg.constants';

const prisma = new PrismaClient();

type EggStatus = typeof EGG.STATUS_INCUBATING | typeof EGG.STATUS_HATCHED;

function isMissingTableError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2021';
}

function assertValidEggStatus(status: unknown): asserts status is EggStatus {
  if (status !== 'INCUBATING' && status !== 'HATCHED') {
    throw new GraphQLError('Invalid egg status');
  }
}

export function isEggIncubating(egg: { status: string }): boolean {
  assertValidEggStatus(egg.status);
  return egg.status === 'INCUBATING';
}

function traitsFromParents(
  matronTraitsRaw: Prisma.JsonValue | null | undefined,
  patronTraitsRaw: Prisma.JsonValue | null | undefined,
): DragonTrait[] {
  const matronTraits = parseTraits(matronTraitsRaw);
  const patronTraits = parseTraits(patronTraitsRaw);
  if (matronTraits.length > 0 && patronTraits.length > 0) {
    return breedTraits(matronTraits, patronTraits);
  }
  return randomTraits();
}

function serializeEgg<
  T extends {
    hatchesAt: Date;
    createdAt: Date;
    updatedAt?: Date | null;
    traits?: Prisma.JsonValue | null;
    parentA: Parameters<typeof serializeDragon>[0];
    parentB: Parameters<typeof serializeDragon>[0];
    hatchedDragon?: Parameters<typeof serializeDragon>[0] | null;
  },
>(egg: T) {
  return {
    ...egg,
    traits: parseTraits(egg.traits),
    hatchesAt: requireIso(egg.hatchesAt),
    createdAt: requireIso(egg.createdAt),
    updatedAt: toIso(egg.updatedAt),
    parentA: serializeDragon(egg.parentA),
    parentB: serializeDragon(egg.parentB),
    hatchedDragon: egg.hatchedDragon ? serializeDragon(egg.hatchedDragon) : null,
  };
}

const eggInclude = { parentA: true, parentB: true, hatchedDragon: true } as const;

async function backfillEggTraits(egg: {
  id: string;
  traits: Prisma.JsonValue | null;
  parentA: { traits: Prisma.JsonValue | null };
  parentB: { traits: Prisma.JsonValue | null };
}) {
  if (parseTraits(egg.traits).length > 0) return egg;

  const traits = traitsFromParents(egg.parentA.traits, egg.parentB.traits);
  return prisma.egg.update({
    where: { id: egg.id },
    data: { traits: traits as Prisma.InputJsonValue },
    include: eggInclude,
  });
}

/** Hatch an incubating egg into a baby dragon (uses egg traits rolled at mating). */
export async function hatchEgg(eggId: string, ownerId: string) {
  return prisma.$transaction(async (tx) => {
    const egg = await tx.egg.findUnique({
      where: { id: eggId },
      include: { parentA: true, parentB: true },
    });

    if (!egg || egg.ownerId !== ownerId || egg.status !== EGG.STATUS_INCUBATING) {
      return null;
    }

    let traits = parseTraits(egg.traits);
    if (traits.length === 0) {
      traits = traitsFromParents(egg.parentA.traits, egg.parentB.traits);
    }

    const hatched = await tx.dragon.create({
      data: {
        name: 'Baby Dragon',
        ownerId,
        isPublic: false,
        saleValue: 0,
        sireValue: 0,
        traits: traits as Prisma.InputJsonValue,
        parentAId: egg.parentAId,
        parentBId: egg.parentBId,
      },
    });

    const updated = await tx.egg.update({
      where: { id: eggId },
      data: {
        status: EGG.STATUS_HATCHED,
        hatchedDragonId: hatched.id,
        traits: traits as Prisma.InputJsonValue,
      },
      include: eggInclude,
    });

    await createNotification({
      userId: ownerId,
      message: `Your egg hatched into ${hatched.name}!`,
    });

    invalidateCache(`egg:owner:${ownerId}`);
    return serializeEgg(updated);
  });
}

async function hatchOverdueEggs(ownerId: string) {
  const overdue = await prisma.egg.findMany({
    where: {
      ownerId,
      status: EGG.STATUS_INCUBATING,
      hatchesAt: { lte: new Date() },
    },
    select: { id: true },
  });

  for (const egg of overdue) {
    try {
      await hatchEgg(egg.id, ownerId);
    } catch (error) {
      console.error('hatch-overdue-failed', egg.id, error);
    }
  }
}

export async function createEgg(input: {
  ownerId: string;
  parentAId: string;
  parentBId: string;
  hatchesAt: Date;
  traits: DragonTrait[];
}) {
  try {
    const egg = await prisma.egg.create({
      data: {
        ownerId: input.ownerId,
        parentAId: input.parentAId,
        parentBId: input.parentBId,
        hatchesAt: input.hatchesAt,
        traits: input.traits as Prisma.InputJsonValue,
      },
      include: eggInclude,
    });

    invalidateCache(`egg:owner:${input.ownerId}`);
    return serializeEgg(egg);
  } catch (error) {
    if (isMissingTableError(error)) {
      throw new GraphQLError('Eggs are not available yet — run database migrations.', {
        extensions: { code: 'SERVICE_UNAVAILABLE' },
      });
    }
    throw error;
  }
}

export async function findEggsByOwner(ownerId: string) {
  try {
    await hatchOverdueEggs(ownerId);

    const eggs = await prisma.egg.findMany({
      where: { ownerId },
      orderBy: { createdAt: 'desc' },
      include: eggInclude,
    });

    const withTraits = [];
    for (const egg of eggs) {
      withTraits.push(await backfillEggTraits(egg));
    }

    return withTraits.map(serializeEgg);
  } catch (error) {
    if (isMissingTableError(error)) return [];
    throw error;
  }
}

export async function findEggByOwner(eggId: string, ownerId: string) {
  try {
    let egg = await prisma.egg.findFirst({
      where: { id: eggId, ownerId },
      include: eggInclude,
    });
    if (!egg) return null;

    if (egg.status === EGG.STATUS_INCUBATING && egg.hatchesAt <= new Date()) {
      await hatchEgg(egg.id, ownerId);
      egg = await prisma.egg.findFirst({
        where: { id: eggId, ownerId },
        include: eggInclude,
      });
      if (!egg) return null;
    }

    egg = await backfillEggTraits(egg);
    return serializeEgg(egg);
  } catch (error) {
    if (isMissingTableError(error)) return null;
    throw error;
  }
}

export { traitsFromParents };
