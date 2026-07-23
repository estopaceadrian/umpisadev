import jwt from 'jsonwebtoken';

export type JwtPayload = { sub: string; email: string };

function resolveSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is required');
  return secret;
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, resolveSecret()) as JwtPayload;
}
