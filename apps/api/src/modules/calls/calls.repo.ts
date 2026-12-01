import { and, asc, count, desc, eq, gte, sql } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { callTurns, calls, escalations, promisesToPay, toolCalls } from '../../db/schema/index.js';

export const callsRepo = {
  create: async (v: typeof calls.$inferInsert) => (await db.insert(calls).values(v).returning())[0],
  update: (id: string, v: Partial<typeof calls.$inferInsert>) => db.update(calls).set(v).where(eq(calls.id, id)),
  addTurn: (v: typeof callTurns.$inferInsert) => db.insert(callTurns).values(v),
  addToolCall: (v: typeof toolCalls.$inferInsert) => db.insert(toolCalls).values(v),
  addEscalation: (v: typeof escalations.$inferInsert) => db.insert(escalations).values(v),
  addPromise: async (v: typeof promisesToPay.$inferInsert) => (await db.insert(promisesToPay).values(v).returning())[0],

  list: (limit = 100) =>
    db
      .select({
        id: calls.id,
        direction: calls.direction,
        mode: calls.mode,
        fromNumber: calls.fromNumber,
        toNumber: calls.toNumber,
        residentPmsId: calls.residentPmsId,
        status: calls.status,
        outcome: calls.outcome,
        summary: calls.summary,
        startedAt: calls.startedAt,
        endedAt: calls.endedAt,
        turns: sql<number>`(select count(*) from call_turns ct where ct.call_id = calls.id)::int`,
        escalated: sql<boolean>`exists(select 1 from escalations e where e.call_id = calls.id)`,
      })
      .from(calls)
      .orderBy(desc(calls.startedAt))
      .limit(limit),

  get: async (id: string) => {
    const call = (await db.select().from(calls).where(eq(calls.id, id)))[0];
    if (!call) return undefined;
    const [turns, tools, esc, promises] = await Promise.all([
      db.select().from(callTurns).where(eq(callTurns.callId, id)).orderBy(asc(callTurns.id)),
      db.select().from(toolCalls).where(eq(toolCalls.callId, id)).orderBy(asc(toolCalls.id)),
      db.select().from(escalations).where(eq(escalations.callId, id)).orderBy(asc(escalations.id)),
      db.select().from(promisesToPay).where(eq(promisesToPay.callId, id)),
    ]);
    return { ...call, turns, toolCalls: tools, escalations: esc, promises };
  },

  stats: async () => {
    const since = new Date(new Date().setHours(0, 0, 0, 0));
    const [today] = await db.select({ n: count() }).from(calls).where(gte(calls.startedAt, since));
    const [esc] = await db.select({ n: count() }).from(escalations).where(gte(escalations.createdAt, new Date(Date.now() - 7 * 86_400_000)));
    const [emergencies] = await db.select({ n: count() }).from(escalations).where(and(eq(escalations.severity, 'emergency'), gte(escalations.createdAt, new Date(Date.now() - 7 * 86_400_000))));
    return { callsToday: today.n, escalations7d: esc.n, emergencies7d: emergencies.n };
  },
};
