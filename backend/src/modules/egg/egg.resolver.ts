import { GraphQLError } from 'graphql';
import { requireAuth } from 'src/lib/authGuard';
import type { AuthContext } from 'src/context';
import { findEggsByOwner, findEggByOwner, isEggIncubating } from './egg.service';

export const Query = {
  myEggs: async (_parent: never, _args: unknown, context: AuthContext) => {
    const user = requireAuth(context);
    const eggs = await findEggsByOwner(user.sub);
    return eggs.filter(isEggIncubating);
  },
  egg: async (_parent: never, { id }: { id: string }, context: AuthContext) => {
    const user = requireAuth(context);
    const egg = await findEggByOwner(id, user.sub);
    if (!egg) throw new GraphQLError('Egg not found');
    return egg;
  },
};
