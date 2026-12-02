import { z } from 'zod';
import { namesMatch, normalizeUnit } from '../../lib/fuzzy.js';
import { addDays, isoDate } from '../../lib/time.js';
import { callsRepo } from '../calls/calls.repo.js';
import { leadsRepo } from '../leads/leads.repo.js';
import { createPmsClient } from '../pms-client/pms-client.js';
import { PmsError } from '../pms-client/pms-client.errors.js';
import { classifyPriority, validatePromise } from './agent.policies.js';
import type { CandidateResident, SessionState } from './agent.session.js';

export type ToolResult = { status: 'ok' | 'error' | 'blocked'; data: Record<string, unknown> };

type ToolDef<S extends z.ZodObject> = {
  name: string;
  description: string;
  parameters: S;
  idempotencyKey?: (state: SessionState) => string;
  execute: (state: SessionState, args: z.infer<S>) => Promise<ToolResult>;
};

const ok = (data: Record<string, unknown>): ToolResult => ({ status: 'ok', data });
const blocked = (reason: string): ToolResult => ({ status: 'blocked', data: { blocked: true, reason } });
const failed = (reason: string, extra: Record<string, unknown> = {}): ToolResult => ({ status: 'error', data: { error: reason, ...extra } });
const NOT_ON_FILE = 'This call is not from the phone number on file for this resident. Do not share any balance or payment details. Offer to have the office call back on the number on file.';
const pms = (state: SessionState) => createPmsClient(state.pms);
const money = (cents: number) => `$${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const spokenUnit = (unit: string) => unit.replace(/([A-Z])$/, (l) => ` ${l}`).trim();

function defineTool<S extends z.ZodObject>(def: ToolDef<S>) {
  return def;
}

const lookupCaller = defineTool({
  name: 'lookupCaller',
  description: 'Look up residents whose phone number matches the caller ID. Call this once at the start of an inbound call. It never reveals names; ask the caller for their name and unit next.',
  parameters: z.object({}),
  async execute(state) {
    if (!state.callerPhone) {
      state.callerLookedUp = true;
      return ok({ matches: 0, note: 'No caller ID. Treat as an unknown caller.' });
    }
    const found = await pms(state).findResidentsByPhone(state.callerPhone);
    state.candidateResidents = found.map((r) => ({ id: r.id, firstName: r.firstName, lastName: r.lastName, unitNumber: normalizeUnit(r.unitNumber), status: r.status, timezone: r.timezone }));
    state.callerLookedUp = true;
    const current = state.candidateResidents.filter((c) => c.status === 'current').length;
    return ok({
      matches: found.length,
      currentResidents: current,
      sharedPhone: current > 1,
      onlyPastResidents: found.length > 0 && current === 0,
      next: found.length ? 'Ask for first name, last name and unit number, then call verifyIdentity.' : 'Unknown caller. If they are a resident, ask name and unit and call verifyIdentity. If they want to rent, help them and call createLead.',
    });
  },
});

const verifyIdentity = defineTool({
  name: 'verifyIdentity',
  description: 'Verify the caller is a resident using the first name, last name and unit number they said. Required before creating work orders or discussing balances.',
  parameters: z.object({
    firstName: z.string().min(1).max(60),
    lastName: z.string().min(1).max(60),
    unit: z.string().min(1).max(40),
  }),
  async execute(state, args) {
    state.verificationAttempts += 1;
    if (state.verificationAttempts > 3) return blocked('Too many verification attempts. Offer to have the office call back.');
    let pool: CandidateResident[] = state.candidateResidents;
    if (state.direction === 'outbound' && state.targetResidentId) {
      const r = await pms(state).getResident(state.targetResidentId);
      pool = [{ id: r.id, firstName: r.firstName, lastName: r.lastName, unitNumber: normalizeUnit(r.unitNumber), status: r.status, timezone: r.timezone }];
    } else if (!pool.length) {
      pool = (await pms(state).listResidents()).map((r) => ({ id: r.id, firstName: r.firstName, lastName: r.lastName, unitNumber: normalizeUnit(r.unitNumber), status: r.status, timezone: r.timezone }));
    }
    const unit = normalizeUnit(args.unit);
    const match = pool.find((c) => c.unitNumber === unit && namesMatch(args.firstName, c.firstName) && namesMatch(args.lastName, c.lastName));
    if (!match) {
      const sameName = pool.find((c) => namesMatch(args.firstName, c.firstName) && namesMatch(args.lastName, c.lastName));
      return ok({ verified: false, heardUnit: spokenUnit(unit), hint: sameName ? 'Name matched but the unit did not. Ask them to repeat the unit, letter by letter.' : 'No match. Ask them to spell their last name and repeat the unit.' });
    }
    if (match.status === 'past') {
      return ok({ verified: false, pastResident: true, hint: 'This person has moved out. Do not create work orders or discuss balances. Offer to pass a message to the office.' });
    }
    const detail = await pms(state).getResident(match.id);
    state.identityVerified = true;
    state.phoneOnFile = state.direction === 'outbound' || state.candidateResidents.some((c) => c.id === match.id);
    state.residentId = match.id;
    state.residentName = `${match.firstName} ${match.lastName}`;
    state.residentUnit = match.unitNumber;
    state.unitId = detail.unitId;
    await callsRepo.update(state.callId, { residentPmsId: match.id });
    return ok({
      verified: true,
      firstName: match.firstName,
      unitOnFile: spokenUnit(match.unitNumber),
      property: detail.propertyName,
      phoneOnFile: state.phoneOnFile,
      ...(state.phoneOnFile ? {} : { note: 'This number is not on file for this resident. Repairs are fine. Do not share balances or take payment promises.' }),
    });
  },
});

const createWorkOrder = defineTool({
  name: 'createWorkOrder',
  description: 'Create a maintenance work order for the verified resident. Only call after verifyIdentity succeeded AND you read the unit back and the caller said yes (set unitReadBackConfirmed true).',
  parameters: z.object({
    category: z.enum(['plumbing', 'electrical', 'hvac', 'appliance', 'lock', 'pest', 'structural', 'other']),
    description: z.string().min(3).max(600),
    permissionToEnter: z.boolean(),
    unitReadBackConfirmed: z.boolean(),
  }),
  idempotencyKey: (s) => `${s.callId}:work_order`,
  async execute(state, args) {
    if (!state.identityVerified || !state.residentId || !state.unitId) return blocked('Identity is not verified yet. Call verifyIdentity first.');
    if (args.unitReadBackConfirmed !== true) return blocked('Read the unit back to the caller and get a clear yes before creating the work order.');
    state.unitConfirmed = true;
    if (state.workOrderId) return ok({ workOrderId: state.workOrderId, alreadyCreated: true });
    const priority = classifyPriority(args.description, state.emergency);
    try {
      const wo = await pms(state).createWorkOrder(
        { unitId: state.unitId, residentId: state.residentId, category: args.category, priority, description: args.description, permissionToEnter: args.permissionToEnter },
        `${state.callId}:work_order`,
      );
      state.workOrderId = wo.id;
      state.workOrderPending = false;
      return ok({ workOrderId: wo.id, priority, readBack: `work order number ${wo.id}` });
    } catch (err) {
      if (err instanceof PmsError && err.retryable) {
        state.workOrderPending = true;
        return failed('The maintenance system is not responding right now.', { tellCaller: 'Say the request is noted and the team will confirm the work order number by text shortly. Do not promise a number.' });
      }
      throw err;
    }
  },
});

const getBalance = defineTool({
  name: 'getBalance',
  description: 'Get the verified resident’s current balance. Blocked until identity is verified.',
  parameters: z.object({}),
  async execute(state) {
    if (!state.identityVerified || !state.residentId) return blocked('Identity is not verified. Never discuss money before verifyIdentity succeeds.');
    if (!state.phoneOnFile) return blocked(NOT_ON_FILE);
    const b = await pms(state).getBalance(state.residentId);
    state.balanceCents = b.balanceCents;
    return ok({ balanceCents: b.balanceCents, balance: money(b.balanceCents), lastPaymentAt: b.lastPaymentAt });
  },
});

const recordPromiseToPay = defineTool({
  name: 'recordPromiseToPay',
  description: 'Record that the verified resident promised to pay an amount (in cents) on a date (YYYY-MM-DD). Amount must not exceed the balance and the date must be within 14 days.',
  parameters: z.object({ amountCents: z.number().int(), date: z.string() }),
  async execute(state, args) {
    if (!state.identityVerified || !state.residentId) return blocked('Identity is not verified.');
    if (!state.phoneOnFile) return blocked(NOT_ON_FILE);
    const balance = (await pms(state).getBalance(state.residentId)).balanceCents;
    state.balanceCents = balance;
    const check = validatePromise({ amountCents: args.amountCents, date: args.date, balanceCents: balance });
    if (!check.ok) {
      await escalateInternal(state, `Promise to pay outside policy: ${check.reason}`, 'normal');
      return ok({ recorded: false, reason: check.reason, escalated: true, tellCaller: 'Say a team member will call back to set up a plan that works.' });
    }
    await callsRepo.addPromise({ callId: state.callId, residentPmsId: state.residentId, amountCents: args.amountCents, promisedDate: args.date });
    await pms(state).addNote(state.residentId, `Promise to pay ${money(args.amountCents)} on ${args.date} (call ${state.callId}).`).catch(() => undefined);
    state.promiseRecorded = true;
    return ok({ recorded: true, amount: money(args.amountCents), date: args.date });
  },
});

const createLead = defineTool({
  name: 'createLead',
  description: 'Create a leasing lead for a caller who is interested in renting. Ask for their name first. Leave phone empty to use the caller ID. Use this instead of escalate for tour and callback requests.',
  parameters: z.object({ name: z.string().min(1).max(120), phone: z.string().max(30).optional(), interest: z.string().max(300) }),
  async execute(state, args) {
    if (state.leadId) return ok({ leadId: state.leadId, alreadyCreated: true });
    const lead = await leadsRepo.create({ name: args.name, phone: args.phone || state.callerPhone, interest: args.interest, source: 'call', notes: `Created from call ${state.callId}` });
    state.leadId = lead.id;
    await callsRepo.update(state.callId, { leadId: lead.id });
    return ok({ leadId: lead.id, created: true });
  },
});

const listVacantUnits = defineTool({
  name: 'listVacantUnits',
  description: 'List vacant units available to rent, with rent and size.',
  parameters: z.object({}),
  async execute(state) {
    const units = await pms(state).listUnits('vacant');
    return ok({ units: units.map((u) => ({ unit: spokenUnit(normalizeUnit(u.unitNumber)), property: u.propertyName, city: u.city, beds: u.beds, baths: u.baths, rent: money(u.rentCents) })) });
  },
});

async function escalateInternal(state: SessionState, reason: string, severity: 'emergency' | 'high' | 'normal') {
  await callsRepo.addEscalation({ callId: state.callId, reason, severity });
  state.escalated = true;
}

const escalate = defineTool({
  name: 'escalate',
  description: 'Hand the call to a human: the caller asks for a person, is very upset, or the request is outside what you can do.',
  parameters: z.object({ reason: z.string().min(3).max(300) }),
  async execute(state, args) {
    await escalateInternal(state, args.reason, 'high');
    return ok({ escalated: true, tellCaller: 'Say a team member will call them back today.' });
  },
});

const endCall = defineTool({
  name: 'endCall',
  description: 'End the call after saying goodbye.',
  parameters: z.object({}),
  async execute(state) {
    state.ended = true;
    return ok({ ended: true });
  },
});

export const TOOLS = [lookupCaller, verifyIdentity, createWorkOrder, getBalance, recordPromiseToPay, createLead, listVacantUnits, escalate, endCall] as const;
export type ToolName = (typeof TOOLS)[number]['name'];
export const toolByName = new Map<string, ToolDef<z.ZodObject>>(TOOLS.map((t) => [t.name, t as unknown as ToolDef<z.ZodObject>]));

export async function runTool(state: SessionState, name: string, rawArgs: unknown): Promise<ToolResult> {
  const tool = toolByName.get(name);
  const started = Date.now();
  let result: ToolResult;
  let args: unknown = rawArgs;
  if (!tool) {
    result = failed(`Unknown tool ${name}`);
  } else {
    const parsed = tool.parameters.safeParse(rawArgs ?? {});
    if (!parsed.success) {
      result = failed('Invalid arguments', { issues: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`) });
    } else {
      args = parsed.data;
      try {
        result = await tool.execute(state, parsed.data);
      } catch (err) {
        result = failed(err instanceof PmsError ? `PMS ${err.kind}: ${err.message}` : 'Tool failed unexpectedly');
      }
    }
  }
  await callsRepo.addToolCall({
    callId: state.callId,
    toolName: name,
    argsJson: args as object,
    resultJson: result.data,
    status: result.status,
    durationMs: Date.now() - started,
    idempotencyKey: tool?.idempotencyKey?.(state) ?? null,
  });
  return result;
}

export async function escalateEmergency(state: SessionState, reason: string) {
  const started = Date.now();
  await escalateInternal(state, `Emergency: ${reason}`, 'emergency');
  await callsRepo.addToolCall({ callId: state.callId, toolName: 'escalate', argsJson: { reason, source: 'policy' }, resultJson: { escalated: true, severity: 'emergency' }, status: 'ok', durationMs: Date.now() - started });
}

export const promiseDateHint = () => `Today is ${isoDate(new Date())}. The latest allowed promise date is ${isoDate(addDays(new Date(), 14))}.`;
