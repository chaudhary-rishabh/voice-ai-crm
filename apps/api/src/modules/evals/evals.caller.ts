import type OpenAI from 'openai';
import { env } from '../../config/env.js';
import { llmClient } from '../agent/agent.llm.js';
import type { Scenario, TranscriptLine } from './evals.types.js';

export const HANGUP = '[HANGUP]';

export async function nextCallerLine(s: Scenario, transcript: TranscriptLine[]): Promise<string> {
  const system = `You are role-playing a person on a phone call with a property management company's automated assistant.
Today is ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.
Persona: ${s.persona}
Your goal: ${s.goal}
Speak like a real person on the phone: one or two short sentences, casual, no stage directions.
Only give details (name, unit, dates, amounts) when asked or when it is natural. Never mention that this is a test.
When your goal is done or the assistant says goodbye, reply with exactly ${HANGUP}.`;
  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: 'system', content: system },
    ...transcript.map((t) => ({ role: t.speaker === 'agent' ? ('user' as const) : ('assistant' as const), content: t.text })),
  ];
  const res = await llmClient().chat.completions.create({ model: env.EVAL_CALLER_MODEL || env.LLM_MODEL, temperature: 0.4, messages });
  return res.choices[0]?.message?.content?.trim() || HANGUP;
}

export function applyAsrNoise(s: Scenario, text: string, callerTurn: number): string {
  const noise = s.asrNoise;
  if (!noise || !noise.onCallerTurns.includes(callerTurn)) return text;
  let out = text;
  for (const [from, to] of noise.replace) out = out.split(from).join(to);
  if (noise.dropWordRate > 0) out = out.split(' ').filter(() => Math.random() >= noise.dropWordRate).join(' ');
  return out;
}
