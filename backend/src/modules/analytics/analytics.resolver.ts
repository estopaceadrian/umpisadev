import { requireAuth } from 'src/lib/authGuard';
import type { AuthContext } from 'src/context';
import { logEvent, listUserEvents } from './analytics.service';
import type { AnalyticsEventType } from './analytics.constants';

export const Query = {
  myAnalytics: async (_parent: never, args: { limit?: number }, context: AuthContext) => {
    const user = requireAuth(context);
    return listUserEvents(user.sub, args.limit ?? 50);
  },
};

export const Mutation = {
  logAnalytics: async (
    _parent: never,
    args: { type: AnalyticsEventType; properties?: string },
    context: AuthContext,
  ) => {
    const user = requireAuth(context);
    return logEvent(user.sub, { type: args.type, properties: args.properties });
  },
};
