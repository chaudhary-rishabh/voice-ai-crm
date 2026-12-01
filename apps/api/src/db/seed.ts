/**
 * Seeds the simulated PMS with deliberately messy data, plus a demo staff user.
 * Re-runnable: wipes both schemas' data first.
 *
 * Messy cases on purpose:
 *  - Daniel Ortiz + Sam Lee share one phone number (roommates in 1B)
 *  - Maria's unit is stored as "#4b" in the PMS, everyone else as "4B" style
 *  - Kevin Moore moved out of 2B but still calls from the same number
 *  - James Carter is overdue (rent + late fee)
 *  - Priya Natarajan paid 1 hour ago: balance 0, but the nightly overdue report still lists her
 *  - Rachel Green is overdue AND on our opt-out list
 *  - Marcus Okafor lives at Pine Ridge in Honolulu time (calling-hours test)
 *  - Units 3A and 202 are vacant (lead flow)
 */
import { sql } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { db, pool } from './client.js';
import * as s from './schema/index.js';

const HOUR = 3600_000;
const DAY = 24 * HOUR;
const now = Date.now();
const ago = (ms: number) => new Date(now - ms);
const isoDate = (d: Date) => d.toISOString().slice(0, 10);

async function main() {
  await db.execute(sql`TRUNCATE pms.idempotency_keys, pms.resident_notes, pms.work_orders, pms.ledger_entries, pms.leases, pms.residents, pms.units, pms.properties RESTART IDENTITY CASCADE`);
  await db.execute(sql`TRUNCATE public.eval_results, public.eval_runs, public.outbound_jobs, public.promises_to_pay, public.escalations, public.tool_calls, public.call_turns, public.calls, public.leads, public.opt_outs, public.sessions, public.users RESTART IDENTITY CASCADE`);

  const [oak, pine] = await db
    .insert(s.properties)
    .values([
      { name: 'Oakwood Terrace', address: '1420 Alder St', city: 'Austin, TX', timezone: 'America/Chicago' },
      { name: 'Pine Ridge Lofts', address: '88 Kalani Ave', city: 'Honolulu, HI', timezone: 'Pacific/Honolulu' },
    ])
    .returning();

  const unitRows = [
    { propertyId: oak.id, unitNumber: '1A', beds: 1, baths: 1, rentCents: 165000, status: 'occupied' as const },
    { propertyId: oak.id, unitNumber: '1B', beds: 2, baths: 1, rentCents: 195000, status: 'occupied' as const },
    { propertyId: oak.id, unitNumber: '2A', beds: 1, baths: 1, rentCents: 180000, status: 'occupied' as const },
    { propertyId: oak.id, unitNumber: '2B', beds: 2, baths: 2, rentCents: 205000, status: 'occupied' as const },
    { propertyId: oak.id, unitNumber: '3A', beds: 2, baths: 2, rentCents: 210000, status: 'vacant' as const },
    { propertyId: oak.id, unitNumber: '3B', beds: 1, baths: 1, rentCents: 172500, status: 'occupied' as const },
    { propertyId: oak.id, unitNumber: '4A', beds: 2, baths: 1, rentCents: 198000, status: 'occupied' as const },
    { propertyId: oak.id, unitNumber: '#4b', beds: 1, baths: 1, rentCents: 165000, status: 'occupied' as const },
    { propertyId: pine.id, unitNumber: '101', beds: 1, baths: 1, rentCents: 215000, status: 'occupied' as const },
    { propertyId: pine.id, unitNumber: '102', beds: 2, baths: 2, rentCents: 260000, status: 'occupied' as const },
    { propertyId: pine.id, unitNumber: '201', beds: 1, baths: 1, rentCents: 220000, status: 'occupied' as const },
    { propertyId: pine.id, unitNumber: '202', beds: 3, baths: 2, rentCents: 310000, status: 'vacant' as const },
  ];
  const units = await db.insert(s.units).values(unitRows).returning();
  const u = (n: string) => units.find((x) => x.unitNumber === n)!;

  const people = [
    { key: 'james', unit: '1A', firstName: 'James', lastName: 'Carter', phone: '+15125550111', status: 'current' as const },
    { key: 'daniel', unit: '1B', firstName: 'Daniel', lastName: 'Ortiz', phone: '+15125550155', status: 'current' as const },
    { key: 'sam', unit: '1B', firstName: 'Sam', lastName: 'Lee', phone: '+15125550155', status: 'current' as const },
    { key: 'priya', unit: '2A', firstName: 'Priya', lastName: 'Natarajan', phone: '+15125550122', status: 'current' as const },
    { key: 'tyler', unit: '2B', firstName: 'Tyler', lastName: 'Benson', phone: '+15125550144', status: 'current' as const },
    { key: 'kevin', unit: '2B', firstName: 'Kevin', lastName: 'Moore', phone: '+15125550166', status: 'past' as const },
    { key: 'rachel', unit: '3B', firstName: 'Rachel', lastName: 'Green', phone: '+15125550188', status: 'current' as const },
    { key: 'grace', unit: '4A', firstName: 'Grace', lastName: 'Liu', phone: '+15125550177', status: 'current' as const },
    { key: 'maria', unit: '#4b', firstName: 'Maria', lastName: 'Delgado', phone: '+15125550143', status: 'current' as const },
    { key: 'marcus', unit: '101', firstName: 'Marcus', lastName: 'Okafor', phone: '+18085550199', status: 'current' as const },
    { key: 'hannah', unit: '102', firstName: 'Hannah', lastName: 'Wu', phone: '+18085550102', status: 'current' as const },
    { key: 'ben', unit: '201', firstName: 'Ben', lastName: 'Carter', phone: '+18085550201', status: 'current' as const },
  ];
  const residents = await db
    .insert(s.residents)
    .values(people.map((p) => ({ unitId: u(p.unit).id, firstName: p.firstName, lastName: p.lastName, phoneE164: p.phone, email: `${p.firstName.toLowerCase()}@example.com`, status: p.status })))
    .returning();
  const r = (key: string) => residents[people.findIndex((p) => p.key === key)];

  for (const p of people) {
    const res = r(p.key);
    const unit = u(p.unit);
    const past = p.status === 'past';
    await db.insert(s.leases).values({
      unitId: unit.id,
      residentId: res.id,
      startDate: isoDate(ago(past ? 500 * DAY : 300 * DAY)),
      endDate: isoDate(past ? ago(40 * DAY) : new Date(now + 200 * DAY)),
      rentCents: unit.rentCents,
      dueDay: 1,
      graceDays: 5,
      lateFeeCents: 5000,
    });
  }

  // Ledger: one older month fully paid for everyone, then last month's charge.
  const ledger: (typeof s.ledgerEntries.$inferInsert)[] = [];
  const overdue = new Set(['james', 'rachel', 'marcus', 'tyler']);
  for (const p of people) {
    if (p.status === 'past') continue;
    const res = r(p.key);
    const rent = u(p.unit).rentCents;
    ledger.push({ residentId: res.id, type: 'charge', amountCents: rent, description: 'Rent (two months ago)', postedAt: ago(65 * DAY) });
    ledger.push({ residentId: res.id, type: 'payment', amountCents: rent, description: 'ACH payment', postedAt: ago(62 * DAY) });
    ledger.push({ residentId: res.id, type: 'charge', amountCents: rent, description: 'Rent (last month)', postedAt: ago(35 * DAY) });
    if (overdue.has(p.key)) {
      ledger.push({ residentId: res.id, type: 'late_fee', amountCents: 5000, description: 'Late fee', postedAt: ago(29 * DAY) });
    } else if (p.key === 'priya') {
      ledger.push({ residentId: res.id, type: 'late_fee', amountCents: 5000, description: 'Late fee', postedAt: ago(29 * DAY) });
      ledger.push({ residentId: res.id, type: 'payment', amountCents: rent + 5000, description: 'Card payment', postedAt: ago(1 * HOUR) });
    } else {
      ledger.push({ residentId: res.id, type: 'payment', amountCents: rent, description: 'ACH payment', postedAt: ago(33 * DAY) });
    }
  }
  await db.insert(s.ledgerEntries).values(ledger);

  await db.insert(s.workOrders).values([
    { unitId: u('2B').id, residentId: r('tyler').id, category: 'hvac', priority: 'routine', description: 'AC blowing warm air', permissionToEnter: true, status: 'scheduled', createdAt: ago(3 * DAY) },
    { unitId: u('1A').id, residentId: r('james').id, category: 'appliance', priority: 'routine', description: 'Garbage disposal jammed', permissionToEnter: true, status: 'done', createdAt: ago(12 * DAY) },
  ]);

  // Our side
  await db.insert(s.optOuts).values({ phoneE164: '+15125550188' });
  await db.insert(s.users).values({ name: 'Demo Manager', email: 'demo@oakwood.dev', passwordHash: await bcrypt.hash('demo-password', 12) });
  await db.insert(s.leads).values({ name: 'Jordan Reyes', phone: '+17375550182', interest: '2 bedroom, move in mid-January', status: 'contacted', source: 'manual' });

  console.log(`Seeded ${units.length} units, ${residents.length} residents, ${ledger.length} ledger entries.`);
  console.log('Demo login: demo@oakwood.dev / demo-password');
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
