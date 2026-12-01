import { Router } from 'express';
import { z } from 'zod';
import { notFound } from '../../lib/errors.js';
import { validate } from '../../middleware/validate.js';
import { llmClient } from './agent.llm.js';
import { publicState } from './agent.session.js';
import { TextConversation } from './agent.runner.js';

const conversations = new Map<string, { conv: TextConversation; touched: number }>();
const TTL_MS = 30 * 60 * 1000;

setInterval(() => {
  const cutoff = Date.now() - TTL_MS;
  for (const [id, entry] of conversations) {
    if (entry.touched < cutoff) {
      conversations.delete(id);
      void entry.conv.finish();
    }
  }
}, 60_000).unref();

const chatSchema = z.object({
  callId: z.string().uuid().optional(),
  message: z.string().trim().min(1).max(1000).optional(),
  end: z.boolean().optional(),
  direction: z.enum(['inbound', 'outbound']).default('inbound'),
  callerPhone: z.string().max(20).nullable().optional(),
  residentId: z.number().int().positive().optional(),
});

export const agentRoutes = Router();

agentRoutes.post('/chat', validate({ body: chatSchema }), async (req, res) => {
  const body = req.body as z.infer<typeof chatSchema>;
  if (!body.callId) {
    llmClient();
    const { conv, opening } = await TextConversation.start({
      direction: body.direction,
      mode: 'text',
      callerPhone: body.direction === 'inbound' ? body.callerPhone ?? null : null,
      targetResidentId: body.direction === 'outbound' ? body.residentId ?? null : null,
    });
    conversations.set(conv.callId, { conv, touched: Date.now() });
    res.status(201).json({ data: { callId: conv.callId, reply: opening, ended: false, state: publicState(conv.core.state) } });
    return;
  }
  const entry = conversations.get(body.callId);
  if (!entry) throw notFound('Conversation not found or expired');
  entry.touched = Date.now();
  if (body.end || !body.message) {
    conversations.delete(body.callId);
    const result = await entry.conv.finish();
    res.json({ data: { callId: body.callId, ended: true, ...result } });
    return;
  }
  const reply = await entry.conv.reply(body.message);
  if (reply.ended) {
    conversations.delete(body.callId);
    await entry.conv.finish();
  }
  res.json({ data: { callId: body.callId, reply: reply.text, latencyMs: reply.latencyMs, tools: reply.tools, ended: reply.ended, state: publicState(entry.conv.core.state) } });
});
