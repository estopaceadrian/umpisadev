import { GraphQLError } from 'graphql';
import { AuthContext } from 'src/context';

export function requireAuth(context: AuthContext) {
  if (!context.user) {
    throw new GraphQLError('Unauthorized', { extensions: { code: 'UNAUTHENTICATED' } });
  }
  return context.user;
}
