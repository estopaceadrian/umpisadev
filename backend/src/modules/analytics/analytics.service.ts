import { PrismaClient } from '@prisma/client';
import { getOrSetCache } from 'src/lib/cache';
import { ANALYTICS } from './analytics.constants';

const prisma = new PrismaClient();

type AnalyticsEventType = typeof ANALYTICS.EVENT_TYPES[number];

type AnalyticsEventInput = {
  type: AnalyticsEventType;
  properties?: string;
};

export async function logEvent(userId: string, input: AnalyticsEventInput) {
  if (!ANALYTICS.EVENT_TYPES.includes(input.type)) {
    throw new Error(`Unsupported analytics event type: ${input.type}`);
  }

  return prisma.analyticsEvent.create({
    data: {
      userId,
      type: input.type,
      properties: input.properties,
    },
  });
}

export async function listUserEvents(userId: string, limit?: number) {
  const capped = Math.min(limit ?? 50, ANALYTICS.MAX_PAGE_SIZE);
  return getOrSetCache(`analytics:user:${userId}:recent`, ANALYTICS.TTL_SECONDS, () =>
    prisma.analyticsEvent.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: capped,
    })
  );
}
