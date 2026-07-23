import { signup, login, currentUser } from './auth.service';

export const Query = {
  me: async (_parent: never, _args: unknown, context: unknown) => {
    return currentUser((context as { user?: { sub?: string } }).user?.sub ?? '');
  },
};

export const Mutation = {
  signup: async (_parent: never, args: { email: string; password: string; name: string; birthday?: string }) =>
    signup(args),
  login: async (_parent: never, args: { email: string; password: string }) =>
    login(args),
};
