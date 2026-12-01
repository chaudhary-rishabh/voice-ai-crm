import { desc, eq } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { leads } from '../../db/schema/index.js';

export const leadsRepo = {
  list: () => db.select().from(leads).orderBy(desc(leads.createdAt)),
  create: async (v: typeof leads.$inferInsert) => (await db.insert(leads).values(v).returning())[0],
  update: async (id: number, v: Partial<typeof leads.$inferInsert>) => (await db.update(leads).set(v).where(eq(leads.id, id)).returning())[0],
};
