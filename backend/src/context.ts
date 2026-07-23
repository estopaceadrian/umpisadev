import { verifyToken, JwtPayload } from 'src/lib/token';

export interface AuthContext {
  user: JwtPayload | null;
}

export function buildContext(req?: { headers?: { authorization?: string } }): AuthContext {
  const header = req?.headers?.authorization;
  let user: JwtPayload | null = null;

  if (typeof header === 'string' && header.startsWith('Bearer ')) {
    const token = header.slice('Bearer '.length).trim();
    try {
      user = verifyToken(token);
    } catch {
      user = null;
    }
  }

  return { user };
}
