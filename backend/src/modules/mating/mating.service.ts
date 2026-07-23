import { PrismaClient } from '@prisma/client';
import { GraphQLError } from 'graphql';
import { createEgg, hatchEgg, traitsFromParents } from '../egg/egg.service';
import { scheduleJob } from 'src/lib/queue';
import { EGG } from '../egg/egg.constants';

const prisma = new PrismaClient();

async function findDragonOrFail(id: string) {
  const dragon = await prisma.dragon.findUnique({
    where: { id },
    select: { id: true, ownerId: true, traits: true },
  });

  if (!dragon) {
    throw new GraphQLError(`Dragon ${id} not found`);
  }

  return dragon;
}

async function listDragonsForOwner(ownerId: string) {
  return prisma.dragon.findMany({
    where: { ownerId },
    select: { id: true },
  });
}

async function findOngoingEgg(ownerId: string) {
  return prisma.egg.findFirst({
    where: {
      ownerId,
      status: EGG.STATUS_INCUBATING,
    },
  });
}

export async function mateDragons(dragonAId: string, dragonBId: string, ownerId: string) {
  if (dragonAId === dragonBId) {
    throw new GraphQLError('Dragons must be different to mate');
  }

  const [dragonA, dragonB] = await Promise.all([
    findDragonOrFail(dragonAId),
    findDragonOrFail(dragonBId),
  ]);

  if (dragonA.ownerId !== ownerId || dragonB.ownerId !== ownerId) {
    throw new GraphQLError('Both dragons must belong to you', {
      extensions: { code: 'FORBIDDEN' },
    });
  }

  const dragons = await listDragonsForOwner(ownerId);
  if (dragons.length < 2) {
    throw new GraphQLError('You need at least 2 dragons to mate', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }

  const ongoing = await findOngoingEgg(ownerId);
  if (ongoing) {
    throw new GraphQLError('You already have an incubating egg');
  }

  const traits = traitsFromParents(dragonA.traits, dragonB.traits);
  const hatchesAt = new Date(Date.now() + EGG.HATCH_DURATION_SECONDS * 1000);

  const egg = await createEgg({
    ownerId,
    parentAId: dragonAId,
    parentBId: dragonBId,
    hatchesAt,
    traits,
  });

  scheduleJob(hatchesAt, async () => {
    await hatchEgg(egg.id, ownerId);
  });

  return egg;
}
