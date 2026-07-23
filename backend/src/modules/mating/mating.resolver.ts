import { requireAuth } from 'src/lib/authGuard';
import type { AuthContext } from 'src/context';
import { mateDragons } from './mating.service';

export const Mutation = {
  mateDragons: async (
    _parent: never,
    args: { dragonAId: string; dragonBId: string },
    context: AuthContext,
  ) => {
    const user = requireAuth(context);
    return mateDragons(args.dragonAId, args.dragonBId, user.sub);
  },
};
