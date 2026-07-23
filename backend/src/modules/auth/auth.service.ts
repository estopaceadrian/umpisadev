import jwt from 'jsonwebtoken';
import { findUserByEmail, createUser, findUserById, verifyPassword, serializeUser } from 'src/modules/user/user.service';
import { AUTH } from 'src/lib/constants';

type JwtPayload = { sub: string; email: string };

function signToken(payload: JwtPayload) {
  return jwt.sign(payload, requireSecret(), { expiresIn: AUTH.JWT_EXPIRES_IN });
}

function requireSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is required');
  return secret;
}

export async function signup({ email, password, name, birthday }: { email: string; password: string; name: string; birthday?: string }) {
  const user = await createUser({ email, name, birthday, password });
  const token = signToken({ sub: user.id, email: user.email });
  return { token, user: serializeUser(user) };
}

export async function login({ email, password }: { email: string; password: string }) {
  const user = await findUserByEmail(email);
  if (!user) {
    const error = new Error('Invalid email or password');
    (error as Error & { statusCode?: number }).statusCode = 401;
    throw error;
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    const error = new Error('Invalid email or password');
    (error as Error & { statusCode?: number }).statusCode = 401;
    throw error;
  }

  const token = signToken({ sub: user.id, email: user.email });
  return { token, user: serializeUser(user) };
}

export async function currentUser(userId: string) {
  const user = await findUserById(userId);
  return user ? serializeUser(user) : null;
}
