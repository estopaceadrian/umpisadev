import { PrismaClient, Prisma } from '@prisma/client';
import { GraphQLError } from 'graphql';
import { getOrSetCache, invalidateCache } from 'src/lib/cache';
import { requireIso, toIso } from 'src/lib/serialize';

const prisma = new PrismaClient();

function serializeNotification(notification: {
  id: string;
  userId: string;
  message: string;
  read: boolean;
  createdAt: Date;
  updatedAt?: Date | null;
}) {
  return {
    ...notification,
    createdAt: requireIso(notification.createdAt),
    updatedAt: toIso(notification.updatedAt),
  };
}

function isMissingTableError(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2021'
  );
}

export async function createNotification(input: { userId: string; message: string }) {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId: input.userId,
        message: input.message,
      },
    });
    invalidateCache(`notification:list:${input.userId}`);
    return serializeNotification(notification);
  } catch (error) {
    if (isMissingTableError(error)) {
      throw new GraphQLError('Notifications are not available yet', {
        extensions: { code: 'SERVICE_UNAVAILABLE' },
      });
    }
    throw error;
  }
}

export async function listNotifications(userId: string) {
  try {
    const notifications = await getOrSetCache(`notification:list:${userId}`, 30, () =>
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      }),
    );
    return notifications.map(serializeNotification);
  } catch (error) {
    if (isMissingTableError(error)) return [];
    throw error;
  }
}

export async function markNotificationAsRead(notificationId: string, userId: string) {
  try {
    const notification = await prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId,
      },
    });

    if (!notification) {
      throw new GraphQLError('Notification not found');
    }

    if (notification.read) {
      return serializeNotification(notification);
    }

    const updated = await prisma.notification.update({
      where: { id: notificationId },
      data: { read: true },
    });

    invalidateCache(`notification:list:${userId}`);
    return serializeNotification(updated);
  } catch (error) {
    if (isMissingTableError(error)) {
      throw new GraphQLError('Notifications are not available yet', {
        extensions: { code: 'SERVICE_UNAVAILABLE' },
      });
    }
    throw error;
  }
}
