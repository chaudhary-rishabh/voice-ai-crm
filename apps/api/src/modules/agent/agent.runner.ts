import type OpenAI from 'openai';
import { env } from '../../config/env.js';
import { AgentCore, type StartCallInput } from './agent.core.js';
import { llmClient, openAiTools } from './agent.llm.js';

type Msg = OpenAI.Chat.Completions.ChatCompletionMessageParam;
type WithReasoning = { reasoning_content?: string };

const withReasoning = <T extends Msg>(msg: T, reasoning: string | undefined): T => (reasoning ? { ...msg, reasoning_content: reasoning } : msg);
const withoutReasoning = (msg: Msg): Msg => {
  if (msg.role !== 'assistant' || !('reasoning_content' in msg)) return msg;
  const { reasoning_content: _dropped, ...rest } = msg as Msg & WithReasoning;
  return rest as Msg;
};
export type AgentReply = { text: string; latencyMs: number; ended: boolean; tools: { name: string; status: string }[] };

const MAX_TOOL_STEPS = 6;

export class TextConversation {
  private history: Msg[] = [];

  private constructor(public core: AgentCore) {}

  static async start(input: StartCallInput) {
    const conv = new TextConversation(await AgentCore.start(input));
    const opening = await conv.core.openingLine();
    conv.history.push({ role: 'assistant', content: opening });
    await conv.core.onAgentTurn(opening);
    return { conv, opening };
  }

  get callId() {
    return this.core.callId;
  }

  get ended() {
    return this.core.state.ended;
  }

  async reply(callerText: string): Promise<AgentReply> {
    const started = Date.now();
    const pre = await this.core.onCallerTurn(callerText);
    this.history = this.history.map(withoutReasoning);
    const userIndex = this.history.push({ role: 'user', content: callerText }) - 1;
    if (pre.endNow) {
      this.history.push({ role: 'assistant', content: pre.say! });
      await this.core.onAgentTurn(pre.say!, Date.now() - started);
      return { text: pre.say!, latencyMs: Date.now() - started, ended: true, tools: [] };
    }
    const instructions = pre.say ? `${this.core.instructions()}\n\nYou have already said this to the caller in this turn: "${pre.say}". Continue from there without repeating it.` : this.core.instructions();

    const tools: AgentReply['tools'] = [];
    const spoken: string[] = [];
    let text = '';
    for (let step = 0; step <= MAX_TOOL_STEPS; step++) {
      const completion = await llmClient().chat.completions.create({
        model: env.LLM_MODEL,
        temperature: 0.3,
        messages: [{ role: 'system', content: step === 0 ? instructions : this.core.instructions() }, ...this.history],
        tools: openAiTools,
        tool_choice: step === MAX_TOOL_STEPS ? 'none' : 'auto',
      });
      const msg = completion.choices[0]?.message;
      if (!msg) break;
      const calls = (msg.tool_calls ?? []).filter((c) => c.type === 'function');
      if (!calls.length) {
        text = msg.content?.trim() ?? '';
        if (text) this.history.push(withReasoning({ role: 'assistant', content: text }, (msg as WithReasoning).reasoning_content));
        break;
      }
      if (msg.content?.trim()) spoken.push(msg.content.trim());
      this.history.push(withReasoning({ role: 'assistant', content: msg.content ?? null, tool_calls: calls }, (msg as WithReasoning).reasoning_content));
      for (const call of calls) {
        let args: unknown = {};
        try {
          args = call.function.arguments ? JSON.parse(call.function.arguments) : {};
        } catch {
          args = {};
        }
        const result = await this.core.tool(call.function.name, args);
        tools.push({ name: call.function.name, status: result.status });
        this.history.push({ role: 'tool', tool_call_id: call.id, content: JSON.stringify({ status: result.status, ...result.data }) });
      }
      if (this.core.state.ended) break;
    }
    if (pre.say) this.history.splice(userIndex + 1, 0, { role: 'assistant', content: pre.say });
    if (this.core.state.ended && !text && !spoken.length && !pre.say) text = 'Thanks for calling. Goodbye.';
    const full = [pre.say, ...spoken, text].filter(Boolean).join(' ');
    const latencyMs = Date.now() - started;
    await this.core.onAgentTurn(full, latencyMs);
    return { text: full, latencyMs, ended: this.core.state.ended, tools };
  }

  finish() {
    return this.core.finish();
  }
}
