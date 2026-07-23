import { GraphQLError } from 'graphql';
import { requireAuth } from 'src/lib/authGuard';
import type { AuthContext } from 'src/context';
import { createDragon, findDragonsByOwner, findPublicDragons, findDragonById, updateDragon, deleteDragon } from './dragon.service';
import type { CreateDragonArgs, UpdateDragonArgs } from './dragon.types';

export const Query = {
  dragons: async (_parent: never, _args: unknown, context: AuthContext) => {
    const user = requireAuth(context);
    return findDragonsByOwner(user.sub);
  },
  dragon: async (_parent: never, { id }: { id: string }, context: AuthContext) => {
    const dragon = await findDragonById(id);
    if (!dragon) throw new GraphQLError('Dragon not found');

    const user = context.user;
    if (!dragon.isPublic && (!user || dragon.ownerId !== user.sub)) {
      throw new GraphQLError('Not authorized to view this dragon', { extensions: { code: 'FORBIDDEN' } });
    }

    return dragon;
  },
  publicDragons: async () => findPublicDragons(),
};

export const Mutation = {
  createDragon: async (_parent: never, args: CreateDragonArgs, context: AuthContext) => {
    const user = requireAuth(context);
    return createDragon({
      name: args.name.trim(),
      ownerId: user.sub,
      isPublic: args.isPublic ?? false,
      saleValue: args.saleValue ?? 0,
      sireValue: args.sireValue ?? 0,
      generationId: args.generationId ?? null,
    });
  },
  updateDragon: async (_parent: never, { id, ...rest }: UpdateDragonArgs, context: AuthContext) => {
    const user = requireAuth(context);

    const dragon = await findDragonById(id);
    if (!dragon) throw new GraphQLError('Dragon not found');
    if (dragon.ownerId !== user.sub) throw new GraphQLError('Not authorized to update this dragon', { extensions: { code: 'FORBIDDEN' } });

    return updateDragon(id, rest);
  },
  deleteDragon: async (_parent: never, { id }: { id: string }, context: AuthContext) => {
    const user = requireAuth(context);

    const dragon = await findDragonById(id);
    if (!dragon) throw new GraphQLError('Dragon not found');
    if (dragon.ownerId !== user.sub) throw new GraphQLError('Not authorized to delete this dragon', { extensions: { code: 'FORBIDDEN' } });

    await deleteDragon(id);
    return true;
  },
};
