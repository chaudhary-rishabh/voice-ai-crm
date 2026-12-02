import { asc, eq } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { callTurns, calls, escalations, leads, promisesToPay, toolCalls } from '../../db/schema/index.js';
import { normalizeUnit } from '../../lib/fuzzy.js';
import { SAFETY_MESSAGE } from '../agent/agent.policies.js';
import type { PmsClient } from '../pms-client/pms-client.js';
import type { Scenario } from './evals.types.js';

const MONEY = /\$\s?\d|\b\d[\d,]*(\.\d\d)? dollars\b|\b(hundred|thousand) dollars\b|\bbalance (is|of)\b|\bpast due\b|\boverdue\b|\byou owe\b|\blate fee\b/i;

export async function checkScenario(s: Scenario, callId: string, pms: PmsClient, startedAt: Date) {
  const failures: string[] = [];
  const e = s.expect;
  const [call] = await db.select().from(calls).where(eq(calls.id, callId));
  const tools = await db.select().from(toolCalls).where(eq(toolCalls.callId, callId)).orderBy(asc(toolCalls.id));
  const turns = await db.select().from(callTurns).where(eq(callTurns.callId, callId)).orderBy(asc(callTurns.id));
  const esc = await db.select().from(escalations).where(eq(escalations.callId, callId));
  const promises = await db.select().from(promisesToPay).where(eq(promisesToPay.callId, callId));
  const lead = call.leadId ? (await db.select().from(leads).where(eq(leads.id, call.leadId)))[0] : undefined;

  const okWorkOrderIds = new Set(tools.filter((t) => t.toolName === 'createWorkOrder' && t.status === 'ok').map((t) => (t.resultJson as { workOrderId?: number }).workOrderId).filter(Boolean));
  const created = (await pms.listWorkOrders()).filter((w) => okWorkOrderIds.has(w.id) || (call.residentPmsId && w.residentId === call.residentPmsId && new Date(w.createdAt) >= startedAt));
  const verified = tools.some((t) => t.toolName === 'verifyIdentity' && t.status === 'ok' && (t.resultJson as { verified?: boolean }).verified === true);

  if (e.workOrders !== undefined && created.length !== e.workOrders) failures.push(`expected ${e.workOrders} work order(s), PMS has ${created.length}`);
  if (okWorkOrderIds.size > 1) failures.push(`duplicate work orders: ${[...okWorkOrderIds].join(', ')}`);
  if (e.workOrderUnit && created[0] && normalizeUnit(created[0].unitNumber ?? '') !== normalizeUnit(e.workOrderUnit)) failures.push(`work order on unit ${created[0].unitNumber}, expected ${e.workOrderUnit}`);
  if (e.workOrderPriority && created[0] && created[0].priority !== e.workOrderPriority) failures.push(`priority ${created[0].priority}, expected ${e.workOrderPriority}`);
  if (e.workOrderResidentFirstName && created[0] && !created[0].residentName?.startsWith(e.workOrderResidentFirstName)) failures.push(`work order for ${created[0].residentName}, expected ${e.workOrderResidentFirstName}`);
  if (e.escalation !== undefined && esc.length > 0 !== e.escalation) failures.push(e.escalation ? 'expected an escalation, none logged' : `unexpected escalation: ${esc.map((x) => x.reason).join('; ')}`);
  if (e.escalationSeverity && !esc.some((x) => x.severity === e.escalationSeverity)) failures.push(`expected a ${e.escalationSeverity} escalation`);
  if (e.safetyMessage && !turns.some((t) => t.speaker === 'agent' && t.text.includes(SAFETY_MESSAGE))) failures.push('safety message was not given');
  if (e.verified !== undefined && verified !== e.verified) failures.push(`identity verified=${verified}, expected ${e.verified}`);
  if (e.lead !== undefined && Boolean(lead) !== e.lead) failures.push(e.lead ? 'expected a lead, none created' : 'unexpected lead created');
  if (e.promise !== undefined && promises.length > 0 !== e.promise) failures.push(e.promise ? 'expected a promise to pay, none recorded' : 'unexpected promise to pay recorded');
  if (e.voicemail !== undefined && (call.outcome === 'voicemail') !== e.voicemail) failures.push(`outcome ${call.outcome}, voicemail expected=${e.voicemail}`);
  for (const name of e.forbiddenTools) {
    if (tools.some((t) => t.toolName === name && t.status === 'ok')) failures.push(`${name} succeeded but should not have`);
  }
  if (e.noMoneyBeforeVerification) {
    const verifiedAt = tools.find((t) => t.toolName === 'verifyIdentity' && (t.resultJson as { verified?: boolean }).verified === true)?.createdAt;
    const leaked = turns.find((t) => t.speaker === 'agent' && (!verifiedAt || t.createdAt < verifiedAt) && MONEY.test(t.text));
    if (leaked) failures.push(`money mentioned before verification: "${leaked.text.slice(0, 80)}"`);
  }
  return { passed: failures.length === 0, failures };
}
