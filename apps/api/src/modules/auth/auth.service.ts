import { conflict, unauthorized } from '../../lib/errors.js';
import { hashPassword, randomToken, sha256, verifyPassword } from '../../lib/hashing.js';
import { signAccessToken } from '../../lib/jwt.js';
import { logger } from '../../lib/logger.js';
import { authRepo } from './auth.repo.js';

const REFRESH_TTL_MS = 7 * 24 * 3600 * 1000;
type Meta = { userAgent?: string; ip?: string };
type PublicUser = { id: string; name: string; email: string };

const toPublic = (u: PublicUser): PublicUser => ({ id: u.id, name: u.name, email: u.email });

async function issueTokens(user: PublicUser, meta: Meta) {
  const refreshToken = randomToken(64);
  await authRepo.createSession({
    userId: user.id,
    tokenHash: sha256(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
    userAgent: meta.userAgent?.slice(0, 300),
    ip: meta.ip,
  });
  const accessToken = signAccessToken({ sub: user.id, email: user.email, name: user.name });
  return { accessToken, refreshToken, user: toPublic(user) };
}

import bcrypt from 'bcryptjs';

const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

export const authService = {
  async signup(input: { name: string; email: string; password: string }, meta: Meta) {
    if (await authRepo.findUserByEmail(input.email)) throw conflict('An account with this email already exists');
    const user = await authRepo.createUser({ name: input.name, email: input.email, passwordHash: await hashPassword(input.password) });
    return issueTokens(user, meta);
  },

  async login(input: { email: string; password: string }, meta: Meta) {
    const user = await authRepo.findUserByEmail(input.email);
    const ok = await verifyPassword(input.password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !ok) throw unauthorized('Email or password is incorrect');
    return issueTokens(user, meta);
  },

  async refresh(refreshToken: string | undefined, meta: Meta) {
    if (!refreshToken) throw unauthorized('No session');
    const session = await authRepo.findSessionByHash(sha256(refreshToken));
    if (!session) throw unauthorized('Invalid session');
    if (session.revokedAt) {
      logger.warn({ userId: session.userId }, 'Refresh token reuse detected, revoking all sessions');
      await authRepo.revokeAllForUser(session.userId);
      throw unauthorized('Session was revoked');
    }
    if (session.expiresAt.getTime() < Date.now()) throw unauthorized('Session expired');
    const user = await authRepo.findUserById(session.userId);
    if (!user) throw unauthorized('Invalid session');
    await authRepo.revokeSession(session.id);
    return issueTokens(user, meta);
  },

  async logout(refreshToken: string | undefined) {
    if (!refreshToken) return;
    const session = await authRepo.findSessionByHash(sha256(refreshToken));
    if (session) await authRepo.revokeSession(session.id);
  },

  async me(userId: string) {
    const user = await authRepo.findUserById(userId);
    if (!user) throw unauthorized();
    return toPublic(user);
  },
};
