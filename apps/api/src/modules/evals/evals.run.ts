import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../../config/env.js';
import { db, pool } from '../../db/client.js';
import { evalResults, evalRuns } from '../../db/schema/index.js';
import { startEmbeddedServer } from '../../lib/embeddedServer.js';
import { TextConversation } from '../agent/agent.runner.js';
import { createPmsClient } from '../pms-client/pms-client.js';
import { checkScenario } from './evals.assertions.js';
import { HANGUP, applyAsrNoise, nextCallerLine } from './evals.caller.js';
import { scenarioSchema, type Scenario, type TranscriptLine } from './evals.types.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const scenarioDir = path.resolve(here, '../../../evals/scenarios');
const argv = process.argv.slice(2);
const arg = (name: string) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : undefined;
};

const percentile = (xs: number[], p: number) => {
  if (!xs.length) return null;
  const sorted = [...xs].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];
};

async function loadScenarios(only?: string) {
  const files = (await fs.readdir(scenarioDir)).filter((f) => f.endsWith('.json')).sort();
  const all = await Promise.all(files.map(async (f) => scenarioSchema.parse(JSON.parse(await fs.readFile(path.join(scenarioDir, f), 'utf8')))));
  return only ? all.filter((s) => s.id.includes(only)) : all;
}

async function runScenario(s: Scenario, pmsBaseUrl: string) {
  const pms = createPmsClient({ baseUrl: pmsBaseUrl, faults: s.pmsFaults === 'random' ? undefined : s.pmsFaults });
  let targetResidentId: number | null = null;
  if (s.direction === 'outbound') {
    const matches = await createPmsClient({ baseUrl: pmsBaseUrl, faults: 'off' }).findResidentsByPhone(s.outboundResidentPhone!);
    targetResidentId = (matches.find((r) => r.firstName === s.outboundResidentFirstName) ?? matches[0]).id;
  }
  const startedAt = new Date();
  const { conv, opening } = await TextConversation.start({
    direction: s.direction,
    mode: 'text_eval',
    callerPhone: s.direction === 'inbound' ? s.callerPhone : null,
    targetResidentId,
    toNumber: s.outboundResidentPhone,
    pms: { baseUrl: pmsBaseUrl, faults: s.pmsFaults === 'random' ? undefined : s.pmsFaults },
  });
  const transcript: TranscriptLine[] = [{ speaker: 'agent', text: opening }];
  const latencies: number[] = [];
  let callerTurn = 0;
  let error: string | null = null;
  try {
    while (callerTurn < s.maxTurns && !conv.ended) {
      const said = await nextCallerLine(s, transcript);
      if (said.includes(HANGUP)) break;
      callerTurn += 1;
      const heard = applyAsrNoise(s, said, callerTurn);
      transcript.push({ speaker: 'caller', text: said, heardAs: heard !== said ? heard : undefined });
      const reply = await conv.reply(heard);
      latencies.push(reply.latencyMs);
      transcript.push({ speaker: 'agent', text: reply.text, latencyMs: reply.latencyMs });
    }
  } catch (err) {
    error = (err as Error).message;
  }
  await conv.finish();
  const result = await checkScenario(s, conv.callId, pms, startedAt);
  if (error) result.failures.unshift(`run error: ${error}`);
  return { scenario: s, callId: conv.callId, passed: result.passed && !error, failures: result.failures, transcript, latencies };
}

async function main() {
  if (!env.LLM_API_KEY) {
    console.error('Evals need LLM_API_KEY (and optionally LLM_BASE_URL, LLM_MODEL, EVAL_CALLER_MODEL).');
    process.exitCode = 1;
    return;
  }
  const label = arg('label') ?? `run-${new Date().toISOString().slice(0, 16)}`;
  const scenarios = await loadScenarios(arg('only'));
  const server = await startEmbeddedServer();
  const results = [];
  try {
    for (const s of scenarios) {
      process.stdout.write(`  ${s.id.padEnd(34)} `);
      const r = await runScenario(s, server.pmsBaseUrl);
      results.push(r);
      console.log(r.passed ? 'PASS' : `FAIL  ${r.failures.join(' | ')}`);
    }
  } finally {
    await server.close();
  }
  const all = results.flatMap((r) => r.latencies);
  const pass = results.filter((r) => r.passed).length;
  const p50 = percentile(all, 50);
  const p95 = percentile(all, 95);
  const [run] = await db.insert(evalRuns).values({ versionLabel: label, model: env.LLM_MODEL, passCount: pass, total: results.length, p50LatencyMs: p50, p95LatencyMs: p95 }).returning();
  if (results.length) {
    await db.insert(evalResults).values(results.map((r) => ({ runId: run.id, scenarioId: r.scenario.id, passed: r.passed, failuresJson: r.failures, transcriptJson: { callId: r.callId, title: r.scenario.title, lines: r.transcript } })));
  }
  console.log('');
  console.table(results.map((r) => ({ scenario: r.scenario.id, result: r.passed ? 'pass' : 'FAIL', turns: r.latencies.length, 'p50 ms': percentile(r.latencies, 50) })));
  console.log(`\n${label}: ${pass}/${results.length} passed (${results.length ? Math.round((pass / results.length) * 100) : 0}%), agent turn latency p50 ${p50 ?? '-'}ms, p95 ${p95 ?? '-'}ms, model ${env.LLM_MODEL}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
