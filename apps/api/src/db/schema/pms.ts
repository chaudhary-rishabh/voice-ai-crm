// Tables of the SIMULATED external PMS (think AppFolio). Only modules/pms-sim may import this file.
import { boolean, date, integer, jsonb, pgSchema, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const pms = pgSchema('pms');

export const residentStatus = pms.enum('resident_status', ['current', 'past']);
export const unitStatus = pms.enum('unit_status', ['occupied', 'vacant']);
export const ledgerType = pms.enum('ledger_type', ['charge', 'payment', 'late_fee']);
export const woPriority = pms.enum('work_order_priority', ['emergency', 'urgent', 'routine']);
export const woStatus = pms.enum('work_order_status', ['open', 'scheduled', 'done']);

export const properties = pms.table('properties', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  address: text('address').notNull(),
  city: text('city').notNull(),
  timezone: text('timezone').notNull(),
});

export const units = pms.table('units', {
  id: serial('id').primaryKey(),
  propertyId: integer('property_id').notNull().references(() => properties.id),
  unitNumber: text('unit_number').notNull(),
  beds: integer('beds').notNull(),
  baths: integer('baths').notNull(),
  rentCents: integer('rent_cents').notNull(),
  status: unitStatus('status').notNull(),
});

export const residents = pms.table('residents', {
  id: serial('id').primaryKey(),
  unitId: integer('unit_id').notNull().references(() => units.id),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  phoneE164: text('phone_e164').notNull(),
  email: text('email'),
  status: residentStatus('status').notNull(),
});

export const leases = pms.table('leases', {
  id: serial('id').primaryKey(),
  unitId: integer('unit_id').notNull().references(() => units.id),
  residentId: integer('resident_id').notNull().references(() => residents.id),
  startDate: date('start_date').notNull(),
  endDate: date('end_date').notNull(),
  rentCents: integer('rent_cents').notNull(),
  dueDay: integer('due_day').notNull(),
  graceDays: integer('grace_days').notNull(),
  lateFeeCents: integer('late_fee_cents').notNull(),
});

export const ledgerEntries = pms.table('ledger_entries', {
  id: serial('id').primaryKey(),
  residentId: integer('resident_id').notNull().references(() => residents.id),
  type: ledgerType('type').notNull(),
  amountCents: integer('amount_cents').notNull(),
  description: text('description').notNull(),
  postedAt: timestamp('posted_at', { withTimezone: true }).notNull(),
});

export const workOrders = pms.table('work_orders', {
  id: serial('id').primaryKey(),
  unitId: integer('unit_id').notNull().references(() => units.id),
  residentId: integer('resident_id').references(() => residents.id),
  category: text('category').notNull(),
  priority: woPriority('priority').notNull(),
  description: text('description').notNull(),
  permissionToEnter: boolean('permission_to_enter').notNull(),
  status: woStatus('status').notNull().default('open'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const residentNotes = pms.table('resident_notes', {
  id: serial('id').primaryKey(),
  residentId: integer('resident_id').notNull().references(() => residents.id),
  body: text('body').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const idempotencyKeys = pms.table('idempotency_keys', {
  key: text('key').primaryKey(),
  endpoint: text('endpoint').notNull(),
  responseJson: jsonb('response_json').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
