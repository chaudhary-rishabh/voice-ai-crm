export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const backoffDelay = (attempt: number, baseMs = 200, maxMs = 2000) =>
  Math.round(Math.random() * Math.min(maxMs, baseMs * 2 ** attempt));

export async function withRetry<T>(
  fn: (attempt: number) => Promise<T>,
  opts: { retries: number; shouldRetry: (err: unknown) => boolean; baseMs?: number },
): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= opts.retries; attempt++) {
    try {
      return await fn(attempt);
    } catch (err) {
      lastErr = err;
      if (attempt === opts.retries || !opts.shouldRetry(err)) throw err;
      await sleep(backoffDelay(attempt, opts.baseMs));
    }
  }
  throw lastErr;
}
