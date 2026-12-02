import { env } from '../../config/env.js';
import { withRetry } from '../../lib/retry.js';
import { PmsError } from './pms-client.errors.js';
import type { Balance, OverdueResident, PmsResident, PmsUnit, ResidentDetail, WorkOrder } from './pms-client.types.js';

export type PmsClientOptions = {
  baseUrl?: string;
  apiKey?: string;
  timeoutMs?: number;
  retries?: number;

  faults?: string;
  onAttempt?: (info: { method: string; path: string; attempt: number; error?: string }) => void;
};

export function createPmsClient(opts: PmsClientOptions = {}) {
  const baseUrl = opts.baseUrl ?? env.PMS_BASE_URL;
  const timeoutMs = opts.timeoutMs ?? 3000;
  const retries = opts.retries ?? 2;

  async function once<T>(method: string, path: string, body: unknown, idempotencyKey?: string): Promise<T> {
    const headers: Record<string, string> = { 'x-pms-api-key': opts.apiKey ?? env.PMS_API_KEY, accept: 'application/json' };
    if (body !== undefined) headers['content-type'] = 'application/json';
    if (idempotencyKey) headers['idempotency-key'] = idempotencyKey;
    if (opts.faults) headers['x-pms-faults'] = opts.faults;
    let res: Response;
    try {
      res = await fetch(baseUrl + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(timeoutMs) });
    } catch (err) {
      const name = (err as Error).name;
      if (name === 'TimeoutError' || name === 'AbortError') throw new PmsError('timeout', `PMS did not respond within ${timeoutMs}ms`);
      throw new PmsError('network', `PMS unreachable: ${(err as Error).message}`);
    }
    const json = (await res.json().catch(() => ({}))) as { data?: T; error?: { message?: string } };
    if (res.ok) return json.data as T;
    const msg = json.error?.message ?? `PMS returned ${res.status}`;
    if (res.status === 404) throw new PmsError('not_found', msg, 404);
    if (res.status === 401 || res.status === 403) throw new PmsError('auth', msg, res.status);
    if (res.status >= 500) throw new PmsError('unavailable', msg, res.status);
    throw new PmsError('bad_request', msg, res.status);
  }

  const request = <T>(method: string, path: string, body?: unknown, idempotencyKey?: string) =>
    withRetry(
      async (attempt) => {
        try {
          const out = await once<T>(method, path, body, idempotencyKey);
          opts.onAttempt?.({ method, path, attempt });
          return out;
        } catch (err) {
          opts.onAttempt?.({ method, path, attempt, error: (err as Error).message });
          throw err;
        }
      },
      { retries, shouldRetry: (e) => e instanceof PmsError && e.retryable },
    );

  return {
    findResidentsByPhone: (phone: string) => request<PmsResident[]>('GET', `/residents?phone=${encodeURIComponent(phone)}`),
    listResidents: () => request<PmsResident[]>('GET', '/residents'),
    getResident: (id: number) => request<ResidentDetail>('GET', `/residents/${id}`),
    updateResidentPhone: (id: number, phoneE164: string) => request<ResidentDetail>('PATCH', `/residents/${id}`, { phoneE164 }),
    getBalance: (id: number) => request<Balance>('GET', `/residents/${id}/balance`),
    listOverdue: () => request<OverdueResident[]>('GET', '/residents/overdue'),
    addNote: (id: number, body: string) => request<{ id: number }>('POST', `/residents/${id}/notes`, { body }),
    listUnits: (status?: 'vacant' | 'occupied') => request<PmsUnit[]>('GET', `/units${status ? `?status=${status}` : ''}`),
    getUnit: (id: number) => request<PmsUnit>('GET', `/units/${id}`),
    listWorkOrders: () => request<WorkOrder[]>('GET', '/work-orders'),

    createWorkOrder: (input: { unitId: number; residentId: number | null; category: string; priority: 'emergency' | 'urgent' | 'routine'; description: string; permissionToEnter: boolean }, idempotencyKey: string) =>
      request<WorkOrder>('POST', '/work-orders', input, idempotencyKey),
  };
}

export type PmsClient = ReturnType<typeof createPmsClient>;
export const pmsClient = createPmsClient();
