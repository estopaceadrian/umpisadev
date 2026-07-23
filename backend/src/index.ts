import { Query as authQuery, Mutation as authMutation } from './modules/auth';
import { Query as userQuery, Mutation as userMutation } from './modules/user';
import { Query as dragonQuery, Mutation as dragonMutation } from './modules/dragon';
import { Query as eggQuery } from './modules/egg';
import { Mutation as matingMutation } from './modules/mating';
import { Query as notificationQuery, Mutation as notificationMutation } from './modules/notification';
import { Query as analyticsQuery, Mutation as analyticsMutation } from './modules/analytics';
import { typeDefs as authTypeDefs } from './modules/auth/auth.schema';
import { typeDefs as userTypeDefs } from './modules/user/user.schema';
import { typeDefs as dragonTypeDefs } from './modules/dragon/dragon.schema';
import { typeDefs as eggTypeDefs } from './modules/egg/egg.schema';
import { typeDefs as matingTypeDefs } from './modules/mating/mating.schema';
import { typeDefs as notificationTypeDefs } from './modules/notification/notification.schema';
import { typeDefs as analyticsTypeDefs } from './modules/analytics/analytics.schema';
import { drainDueJobs } from './lib/queue';

setInterval(() => drainDueJobs(), 1000);

export const typeDefs = [
  authTypeDefs,
  userTypeDefs,
  dragonTypeDefs,
  eggTypeDefs,
  matingTypeDefs,
  notificationTypeDefs,
  analyticsTypeDefs,
].join('\n');

export const resolvers = {
  Query: {
    ...authQuery,
    ...userQuery,
    ...dragonQuery,
    ...eggQuery,
    ...notificationQuery,
    ...analyticsQuery,
  },
  Mutation: {
    ...authMutation,
    ...userMutation,
    ...dragonMutation,
    ...matingMutation,
    ...notificationMutation,
    ...analyticsMutation,
  },
};
