import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { createPmsClient } from './pms-client.js';
import { PmsError } from './pms-client.errors.js';

let server: http.Server | undefined;
afterEach(() => new Promise<void>((r) => (server ? server.close(() => r()) : r())));

async function fakePms(handler: (req: http.IncomingMessage, res: http.ServerResponse, n: number) => void) {
  let n = 0;
  server = http.createServer((req, res) => handler(req, res, n++));
  await new Promise<void>((r) => server!.listen(0, r));
  return `http://127.0.0.1:${(server!.address() as AddressInfo).port}`;
}

const body = { unitId: 1, residentId: 2, category: 'plumbing', priority: 'urgent' as const, description: 'leak', permissionToEnter: true };

describe('pms-client', () => {
  it('retries 503s with the same Idempotency-Key', async () => {
    const keys: string[] = [];
    const baseUrl = await fakePms((req, res, n) => {
      keys.push(String(req.headers['idempotency-key']));
      res.setHeader('content-type', 'application/json');
      if (n < 2) {
        res.statusCode = 503;
        res.end(JSON.stringify({ error: { message: 'down' } }));
      } else {
        res.statusCode = 201;
        res.end(JSON.stringify({ data: { id: 42 } }));
      }
    });
    const wo = await createPmsClient({ baseUrl, apiKey: 'k' }).createWorkOrder(body, 'call-1:work_order');
    expect(wo.id).toBe(42);
    expect(keys).toEqual(['call-1:work_order', 'call-1:work_order', 'call-1:work_order']);
  });

  it('retries after a timeout and gets the stored result', async () => {
    const baseUrl = await fakePms((_req, res, n) => {
      res.setHeader('content-type', 'application/json');
      if (n === 0) setTimeout(() => res.end(JSON.stringify({ data: { id: 7 } })), 400);
      else res.end(JSON.stringify({ data: { id: 7 } }));
    });
    const wo = await createPmsClient({ baseUrl, apiKey: 'k', timeoutMs: 150 }).createWorkOrder(body, 'call-2:work_order');
    expect(wo.id).toBe(7);
  });

  it('does not retry 4xx and throws a typed error', async () => {
    let calls = 0;
    const baseUrl = await fakePms((_req, res) => {
      calls++;
      res.statusCode = 404;
      res.end(JSON.stringify({ error: { message: 'Resident not found' } }));
    });
    const err = await createPmsClient({ baseUrl, apiKey: 'k' }).getResident(99).catch((e) => e);
    expect(err).toBeInstanceOf(PmsError);
    expect((err as PmsError).kind).toBe('not_found');
    expect(calls).toBe(1);
  });

  it('gives up after 2 retries', async () => {
    let calls = 0;
    const baseUrl = await fakePms((_req, res) => {
      calls++;
      res.statusCode = 500;
      res.end('{}');
    });
    const err = await createPmsClient({ baseUrl, apiKey: 'k' }).listUnits().catch((e) => e);
    expect((err as PmsError).kind).toBe('unavailable');
    expect(calls).toBe(3);
  });
});
