import readline from 'node:readline/promises';
import { pool } from '../../db/client.js';
import { startEmbeddedServer } from '../../lib/embeddedServer.js';
import { TextConversation } from './agent.runner.js';

const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};

const server = await startEmbeddedServer();
const direction = flag('outbound') ? 'outbound' : 'inbound';
const { conv, opening } = await TextConversation.start({
  direction,
  mode: 'text',
  callerPhone: flag('phone') ?? null,
  targetResidentId: flag('outbound') ? Number(flag('outbound')) : null,
  pms: { baseUrl: server.pmsBaseUrl, faults: flag('faults') },
});

console.log(`call ${conv.callId}\nagent: ${opening}`);
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
while (!conv.ended) {
  const line = (await rl.question('you: ')).trim();
  if (!line || line === '/end') break;
  const r = await conv.reply(line);
  console.log(`agent: ${r.text}  (${r.latencyMs}ms${r.tools.length ? `, tools: ${r.tools.map((t) => `${t.name}:${t.status}`).join(', ')}` : ''})`);
}
console.log(await conv.finish());
rl.close();
await server.close();
await pool.end();
