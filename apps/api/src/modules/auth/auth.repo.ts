import { and, eq, isNull } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { sessions, users } from '../../db/schema/index.js';

export const authRepo = {
  findUserByEmail: async (email: string) => (await db.select().from(users).where(eq(users.email, email)).limit(1))[0],
  findUserById: async (id: string) => (await db.select().from(users).where(eq(users.id, id)).limit(1))[0],
  createUser: async (v: { name: string; email: string; passwordHash: string }) => (await db.insert(users).values(v).returning())[0],
  createSession: async (v: typeof sessions.$inferInsert) => (await db.insert(sessions).values(v).returning())[0],
  findSessionByHash: async (tokenHash: string) => (await db.select().from(sessions).where(eq(sessions.tokenHash, tokenHash)).limit(1))[0],
  revokeSession: (id: string) => db.update(sessions).set({ revokedAt: new Date() }).where(and(eq(sessions.id, id), isNull(sessions.revokedAt))),
  revokeAllForUser: (userId: string) => db.update(sessions).set({ revokedAt: new Date() }).where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt))),
};
