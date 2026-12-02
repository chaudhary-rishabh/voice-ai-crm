import OpenAI from 'openai';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { AppError } from '../../lib/errors.js';
import { TOOLS } from './agent.tools.js';

const extraBody: Record<string, unknown> | null = env.LLM_EXTRA_BODY ? JSON.parse(env.LLM_EXTRA_BODY) : null;

const fetchWithExtraBody: typeof fetch = (input, init) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  if (!extraBody || !url.endsWith('/chat/completions') || typeof init?.body !== 'string') return fetch(input, init);
  return fetch(input, { ...init, body: JSON.stringify({ ...JSON.parse(init.body), ...extraBody }) });
};

let client: OpenAI | null = null;

export function llmClient() {
  if (!env.LLM_API_KEY) throw new AppError(503, 'LLM_NOT_CONFIGURED', 'Set LLM_API_KEY (and optionally LLM_BASE_URL, LLM_MODEL) to use the agent.');
  client ??= new OpenAI({ apiKey: env.LLM_API_KEY, baseURL: env.LLM_BASE_URL || undefined, timeout: 30_000, maxRetries: 2, fetch: fetchWithExtraBody });
  return client;
}

export const openAiTools: OpenAI.Chat.Completions.ChatCompletionTool[] = TOOLS.map((t) => ({
  type: 'function',
  function: { name: t.name, description: t.description, parameters: z.toJSONSchema(t.parameters) as Record<string, unknown> },
}));
