import { GraphQLError } from "graphql";
import { findUserById, updateUser, deleteUser } from "src/modules/user/user.service";
import { requireAuth } from "src/lib/authGuard";
import type { AuthContext } from "src/context";

export const Query = {
  user: async (_parent: never, { id }: { id: string }) => {
    const user = await findUserById(id);
    if (!user) throw new GraphQLError("User not found");
    return user;
  },
};

export const Mutation = {
  updateUser: async (_parent: never, { id, ...rest }: { id: string; name?: string; email?: string; birthday?: string }, context: AuthContext) => {
    const authUser = requireAuth(context);
    if (authUser.sub !== id) throw new GraphQLError("You can only update your own account");
    return updateUser({
      id,
      ...(rest.name !== undefined ? { name: rest.name } : {}),
      ...(rest.email !== undefined ? { email: rest.email } : {}),
      ...(rest.birthday !== undefined && rest.birthday !== null ? { birthday: String(rest.birthday) } : {}),
    });
  },
  deleteUser: async (_parent: never, { id }: { id: string }, context: AuthContext) => {
    const authUser = requireAuth(context);
    if (authUser.sub !== id) throw new GraphQLError("You can only delete your own account");
    await deleteUser(id);
    return true;
  },
};
