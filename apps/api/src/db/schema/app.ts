// Our side ("Daysaver"). Never references the pms schema: PMS ids are stored as plain integers.
import { boolean, integer, jsonb, pgEnum, pgTable, serial, text, timestamp, uuid, index, date } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable(
  'sessions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull().unique(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    userAgent: text('user_agent'),
    ip: text('ip'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('sessions_user_idx').on(t.userId)],
);

export const leadStatus = pgEnum('lead_status', ['new', 'contacted', 'showing', 'closed']);
export const leadSource = pgEnum('lead_source', ['call', 'manual']);

export const leads = pgTable('leads', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  phone: text('phone'),
  email: text('email'),
  interest: text('interest'),
  unitIdInterest: integer('unit_id_interest'),
  status: leadStatus('status').notNull().default('new'),
  source: leadSource('source').notNull().default('manual'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const callDirection = pgEnum('call_direction', ['inbound', 'outbound']);
export const callMode = pgEnum('call_mode', ['browser', 'phone', 'text_eval', 'text']);

export const calls = pgTable(
  'calls',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    direction: callDirection('direction').notNull(),
    mode: callMode('mode').notNull(),
    fromNumber: text('from_number'),
    toNumber: text('to_number'),
    residentPmsId: integer('resident_pms_id'),
    leadId: integer('lead_id'),
    status: text('status').notNull().default('active'),
    outcome: text('outcome'),
    summary: text('summary'),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
    endedAt: timestamp('ended_at', { withTimezone: true }),
  },
  (t) => [index('calls_started_idx').on(t.startedAt)],
);

export const callTurns = pgTable(
  'call_turns',
  {
    id: serial('id').primaryKey(),
    callId: uuid('call_id').notNull().references(() => calls.id, { onDelete: 'cascade' }),
    speaker: text('speaker', { enum: ['caller', 'agent'] }).notNull(),
    text: text('text').notNull(),
    latencyMs: integer('latency_ms'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('call_turns_call_idx').on(t.callId)],
);

export const toolCalls = pgTable(
  'tool_calls',
  {
    id: serial('id').primaryKey(),
    callId: uuid('call_id').notNull().references(() => calls.id, { onDelete: 'cascade' }),
    toolName: text('tool_name').notNull(),
    argsJson: jsonb('args_json'),
    resultJson: jsonb('result_json'),
    status: text('status', { enum: ['ok', 'error', 'blocked'] }).notNull(),
    durationMs: integer('duration_ms').notNull(),
    idempotencyKey: text('idempotency_key'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('tool_calls_call_idx').on(t.callId)],
);

export const escalations = pgTable('escalations', {
  id: serial('id').primaryKey(),
  callId: uuid('call_id').notNull().references(() => calls.id, { onDelete: 'cascade' }),
  reason: text('reason').notNull(),
  severity: text('severity', { enum: ['emergency', 'high', 'normal'] }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const promisesToPay = pgTable('promises_to_pay', {
  id: serial('id').primaryKey(),
  callId: uuid('call_id').notNull().references(() => calls.id, { onDelete: 'cascade' }),
  residentPmsId: integer('resident_pms_id').notNull(),
  amountCents: integer('amount_cents').notNull(),
  promisedDate: date('promised_date').notNull(),
  status: text('status', { enum: ['pending', 'kept', 'broken'] }).notNull().default('pending'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const outboundJobs = pgTable('outbound_jobs', {
  id: serial('id').primaryKey(),
  residentPmsId: integer('resident_pms_id').notNull(),
  residentName: text('resident_name'),
  phone: text('phone'),
  reason: text('reason', { enum: ['rent_reminder'] }).notNull().default('rent_reminder'),
  status: text('status', { enum: ['queued', 'dialing', 'done', 'skipped', 'failed'] }).notNull(),
  skipReason: text('skip_reason'),
  attempts: integer('attempts').notNull().default(0),
  balanceCents: integer('balance_cents'),
  scheduledAt: timestamp('scheduled_at', { withTimezone: true }).notNull().defaultNow(),
  callId: uuid('call_id'),
});

export const optOuts = pgTable('opt_outs', {
  phoneE164: text('phone_e164').primaryKey(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const evalRuns = pgTable('eval_runs', {
  id: serial('id').primaryKey(),
  versionLabel: text('version_label').notNull(),
  model: text('model'),
  passCount: integer('pass_count').notNull(),
  total: integer('total').notNull(),
  p50LatencyMs: integer('p50_latency_ms'),
  p95LatencyMs: integer('p95_latency_ms'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const evalResults = pgTable('eval_results', {
  id: serial('id').primaryKey(),
  runId: integer('run_id').notNull().references(() => evalRuns.id, { onDelete: 'cascade' }),
  scenarioId: text('scenario_id').notNull(),
  passed: boolean('passed').notNull(),
  failuresJson: jsonb('failures_json').notNull(),
  transcriptJson: jsonb('transcript_json').notNull(),
});
