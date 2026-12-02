import { and, asc, desc, eq, inArray, lte, sql } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { idempotencyKeys, leases, ledgerEntries, properties, residentNotes, residents, units, workOrders } from '../../db/schema/pms.js';

const residentSelect = {
  id: residents.id,
  firstName: residents.firstName,
  lastName: residents.lastName,
  phoneE164: residents.phoneE164,
  email: residents.email,
  status: residents.status,
  unitId: units.id,
  unitNumber: units.unitNumber,
  propertyId: properties.id,
  propertyName: properties.name,
  timezone: properties.timezone,
};

const balanceExpr = sql<number>`coalesce(sum(case when ${ledgerEntries.type} = 'payment' then -${ledgerEntries.amountCents} else ${ledgerEntries.amountCents} end), 0)::int`;

export const pmsRepo = {
  listResidents: (phone?: string) =>
    db
      .select(residentSelect)
      .from(residents)
      .innerJoin(units, eq(units.id, residents.unitId))
      .innerJoin(properties, eq(properties.id, units.propertyId))
      .where(phone ? eq(residents.phoneE164, phone) : undefined)
      .orderBy(asc(residents.id)),

  getResident: async (id: number) =>
    (
      await db
        .select(residentSelect)
        .from(residents)
        .innerJoin(units, eq(units.id, residents.unitId))
        .innerJoin(properties, eq(properties.id, units.propertyId))
        .where(eq(residents.id, id))
    )[0],

  updateResidentPhone: async (id: number, phoneE164: string) =>
    (await db.update(residents).set({ phoneE164 }).where(eq(residents.id, id)).returning({ id: residents.id }))[0],

  balance: async (residentId: number, asOf?: Date) =>
    (
      await db
        .select({ balance: balanceExpr })
        .from(ledgerEntries)
        .where(and(eq(ledgerEntries.residentId, residentId), asOf ? lte(ledgerEntries.postedAt, asOf) : undefined))
    )[0]?.balance ?? 0,

  lease: async (residentId: number) =>
    (await db.select().from(leases).where(eq(leases.residentId, residentId)).orderBy(desc(leases.startDate)).limit(1))[0],

  ledger: (residentId: number) => db.select().from(ledgerEntries).where(eq(ledgerEntries.residentId, residentId)).orderBy(asc(ledgerEntries.postedAt)),

  listUnits: (status?: 'vacant' | 'occupied') =>
    db
      .select({ id: units.id, unitNumber: units.unitNumber, beds: units.beds, baths: units.baths, rentCents: units.rentCents, status: units.status, propertyName: properties.name, city: properties.city })
      .from(units)
      .innerJoin(properties, eq(properties.id, units.propertyId))
      .where(status ? eq(units.status, status) : undefined)
      .orderBy(asc(units.id)),

  getUnit: async (id: number) => (await pmsRepo.listUnits()).find((u) => u.id === id),

  listWorkOrders: () =>
    db
      .select({
        id: workOrders.id,
        category: workOrders.category,
        priority: workOrders.priority,
        description: workOrders.description,
        permissionToEnter: workOrders.permissionToEnter,
        status: workOrders.status,
        createdAt: workOrders.createdAt,
        unitId: workOrders.unitId,
        unitNumber: units.unitNumber,
        propertyName: properties.name,
        residentId: workOrders.residentId,
        residentName: sql<string | null>`${residents.firstName} || ' ' || ${residents.lastName}`,
      })
      .from(workOrders)
      .innerJoin(units, eq(units.id, workOrders.unitId))
      .innerJoin(properties, eq(properties.id, units.propertyId))
      .leftJoin(residents, eq(residents.id, workOrders.residentId))
      .orderBy(desc(workOrders.createdAt)),

  createWorkOrderIdempotent: (key: string, input: typeof workOrders.$inferInsert) =>
    db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${key}))`);
      const existing = (await tx.select().from(idempotencyKeys).where(eq(idempotencyKeys.key, key)))[0];
      if (existing) return { replayed: true, body: existing.responseJson as Record<string, unknown> };
      const [wo] = await tx.insert(workOrders).values(input).returning();
      const body = { ...wo, createdAt: wo.createdAt.toISOString() };
      await tx.insert(idempotencyKeys).values({ key, endpoint: 'POST /work-orders', responseJson: body });
      return { replayed: false, body };
    }),

  addNote: async (residentId: number, body: string) => (await db.insert(residentNotes).values({ residentId, body }).returning())[0],

  residentIdsWithEntries: async (ids: number[]) =>
    ids.length ? db.selectDistinct({ id: ledgerEntries.residentId }).from(ledgerEntries).where(inArray(ledgerEntries.residentId, ids)) : [],
};
