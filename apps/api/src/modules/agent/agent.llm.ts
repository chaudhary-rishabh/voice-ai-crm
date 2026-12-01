import OpenAI from 'openai';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { AppError } from '../../lib/errors.js';
import { TOOLS } from './agent.tools.js';

let client: OpenAI | null = null;

export function llmClient() {
  if (!env.LLM_API_KEY) throw new AppError(503, 'LLM_NOT_CONFIGURED', 'Set LLM_API_KEY (and optionally LLM_BASE_URL, LLM_MODEL) to use the agent.');
  client ??= new OpenAI({ apiKey: env.LLM_API_KEY, baseURL: env.LLM_BASE_URL || undefined, timeout: 30_000, maxRetries: 2 });
  return client;
}

export const openAiTools: OpenAI.Chat.Completions.ChatCompletionTool[] = TOOLS.map((t) => ({
  type: 'function',
  function: { name: t.name, description: t.description, parameters: z.toJSONSchema(t.parameters) as Record<string, unknown> },
}));
