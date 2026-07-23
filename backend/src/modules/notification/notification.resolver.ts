import { requireAuth } from 'src/lib/authGuard';
import type { AuthContext } from 'src/context';
import { listNotifications, markNotificationAsRead } from './notification.service';

export const Query = {
  myNotifications: async (_parent: never, _args: unknown, context: AuthContext) => {
    const user = requireAuth(context);
    return listNotifications(user.sub);
  },
};

export const Mutation = {
  markNotificationRead: async (_parent: never, { id }: { id: string }, context: AuthContext) => {
    const user = requireAuth(context);
    return markNotificationAsRead(id, user.sub);
  },
};
