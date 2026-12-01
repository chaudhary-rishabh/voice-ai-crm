import { desc, eq, sql } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { optOuts, outboundJobs } from '../../db/schema/index.js';

export const outboundRepo = {
  list: () => db.select().from(outboundJobs).orderBy(desc(outboundJobs.scheduledAt), desc(outboundJobs.id)).limit(200),
  get: async (id: number) => (await db.select().from(outboundJobs).where(eq(outboundJobs.id, id)))[0],
  create: async (v: typeof outboundJobs.$inferInsert) => (await db.insert(outboundJobs).values(v).returning())[0],
  update: (id: number, v: Partial<typeof outboundJobs.$inferInsert>) => db.update(outboundJobs).set(v).where(eq(outboundJobs.id, id)),
  optedOutPhones: async () => new Set((await db.select().from(optOuts)).map((o) => o.phoneE164)),
  addOptOut: (phone: string) => db.insert(optOuts).values({ phoneE164: phone }).onConflictDoNothing(),
  latestJobByResident: async () => {
    const rows = await db
      .select()
      .from(outboundJobs)
      .where(sql`${outboundJobs.scheduledAt} > now() - interval '24 hours'`)
      .orderBy(desc(outboundJobs.id));
    const map = new Map<number, (typeof rows)[number]>();
    for (const r of rows) if (!map.has(r.residentPmsId)) map.set(r.residentPmsId, r);
    return map;
  },
  attemptsByResident: async () => {
    const rows = await db
      .select({ residentPmsId: outboundJobs.residentPmsId, attempts: sql<number>`count(*) filter (where ${outboundJobs.status} in ('dialing','done','failed'))::int` })
      .from(outboundJobs)
      .where(sql`${outboundJobs.scheduledAt} > now() - interval '30 days'`)
      .groupBy(outboundJobs.residentPmsId);
    return new Map(rows.map((r) => [r.residentPmsId, r.attempts]));
  },
};
