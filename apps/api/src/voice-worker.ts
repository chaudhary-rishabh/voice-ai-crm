import { fileURLToPath } from 'node:url';
import { type JobContext, type JobProcess, ServerOptions, cli, defineAgent, inference, llm, voice } from '@livekit/agents';
import * as cartesia from '@livekit/agents-plugin-cartesia';
import * as deepgram from '@livekit/agents-plugin-deepgram';
import * as openai from '@livekit/agents-plugin-openai';
import * as silero from '@livekit/agents-plugin-silero';
import { type RemoteParticipant, RoomEvent } from '@livekit/rtc-node';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { AgentCore } from './modules/agent/agent.core.js';
import { llmClient } from './modules/agent/agent.llm.js';
import { TOOLS } from './modules/agent/agent.tools.js';
import { outboundRepo } from './modules/outbound/outbound.repo.js';
import type { CallMetadata } from './modules/voice/voice.service.js';

function parseMetadata(...sources: (string | undefined)[]): Partial<CallMetadata> {
  for (const raw of sources) {
    if (!raw) continue;
    try {
      return JSON.parse(raw) as CallMetadata;
    } catch {
      continue;
    }
  }
  return {};
}

function waitForAnswer(ctx: JobContext, participant: RemoteParticipant, timeoutMs = 45_000) {
  if (participant.attributes['sip.callStatus'] === 'active') return Promise.resolve(true);
  return new Promise<boolean>((resolve) => {
    const finish = (answered: boolean) => {
      clearTimeout(timer);
      ctx.room.off(RoomEvent.ParticipantAttributesChanged, onChange);
      ctx.room.off(RoomEvent.ParticipantDisconnected, onLeft);
      resolve(answered);
    };
    const onChange = (_changed: Record<string, string>, p: { identity: string; attributes: Record<string, string> }) => {
      if (p.identity !== participant.identity) return;
      if (p.attributes['sip.callStatus'] === 'active') finish(true);
      if (p.attributes['sip.callStatus'] === 'hangup') finish(false);
    };
    const onLeft = (p: { identity: string }) => {
      if (p.identity === participant.identity) finish(false);
    };
    const timer = setTimeout(() => finish(false), timeoutMs);
    ctx.room.on(RoomEvent.ParticipantAttributesChanged, onChange);
    ctx.room.on(RoomEvent.ParticipantDisconnected, onLeft);
  });
}

class OakwoodAgent extends voice.Agent {
  constructor(private core: AgentCore) {
    const ref: { agent?: OakwoodAgent } = {};
    const tools = TOOLS.map((t) =>
      llm.tool({
        name: t.name,
        description: t.description,
        parameters: t.parameters,
        execute: async (args: unknown) => {
          const result = await core.tool(t.name, args);
          await ref.agent?.updateInstructions(core.instructions());
          return { status: result.status, ...result.data };
        },
      }),
    );
    super({ instructions: core.instructions(), tools });
    ref.agent = this;
  }

  async onEnter() {
    this.session.say(await this.core.openingLine());
  }

  async llmNode(chatCtx: llm.ChatContext, toolCtx: llm.ToolContext, modelSettings: voice.ModelSettings) {
    if (this.core.state.ended) return null;
    return super.llmNode(chatCtx, toolCtx, modelSettings);
  }

  async onUserTurnCompleted(_chatCtx: llm.ChatContext, message: llm.ChatMessage) {
    const outcome = await this.core.onCallerTurn(message.textContent ?? '');
    await this.updateInstructions(this.core.instructions());
    if (outcome.say) this.session.say(outcome.say, { allowInterruptions: false });
    if (outcome.endNow) throw new voice.StopResponse();
  }
}

const speechToText = () =>
  env.DEEPGRAM_API_KEY
    ? new deepgram.STT({ model: 'nova-3', language: 'en-US', apiKey: env.DEEPGRAM_API_KEY })
    : new inference.STT({ model: 'deepgram/nova-3', language: 'en' });

const textToSpeech = () =>
  env.CARTESIA_API_KEY
    ? new cartesia.TTS({ model: 'sonic-3', voice: env.CARTESIA_VOICE_ID, apiKey: env.CARTESIA_API_KEY })
    : new inference.TTS({ model: 'cartesia/sonic-3', voice: env.CARTESIA_VOICE_ID, language: 'en' });

export default defineAgent({
  prewarm: async (proc: JobProcess) => {
    proc.userData.vad = await silero.VAD.load();
  },
  entry: async (ctx: JobContext) => {
    await ctx.connect();
    let meta = parseMetadata(ctx.job.metadata, ctx.room.metadata);
    let callerPhone = meta.callerPhone ?? null;

    if (!meta.direction) {
      const participant = await ctx.waitForParticipant();
      callerPhone = participant.attributes['sip.phoneNumber'] ?? null;
      meta = { direction: 'inbound', mode: 'phone', callerPhone };
    } else if (meta.mode === 'phone' && meta.direction === 'outbound') {
      const callee = await ctx.waitForParticipant();
      if (!(await waitForAnswer(ctx, callee))) {
        logger.info({ room: ctx.room.name, residentId: meta.residentId }, 'Outbound call not answered');
        if (meta.jobId) await outboundRepo.update(meta.jobId, { status: 'failed', skipReason: 'no_answer' });
        ctx.shutdown('no answer');
        return;
      }
    }

    const core = await AgentCore.start({
      direction: meta.direction ?? 'inbound',
      purpose: meta.purpose ?? 'rent',
      mode: meta.mode ?? 'browser',
      callerPhone,
      targetResidentId: meta.direction === 'outbound' ? meta.residentId ?? null : null,
      toNumber: meta.direction === 'outbound' ? meta.phone ?? null : null,
    });
    logger.info({ callId: core.callId, room: ctx.room.name, meta }, 'Call started');

    if (meta.jobId) await outboundRepo.update(meta.jobId, { status: 'dialing', callId: core.callId });

    const session = new voice.AgentSession({
      vad: ctx.proc.userData.vad as silero.VAD,
      stt: speechToText(),
      llm: new openai.LLM({ model: env.LLM_MODEL, client: llmClient(), temperature: 0.3 }),
      tts: textToSpeech(),
      turnHandling: { turnDetection: new inference.TurnDetector({ version: 'v1-mini' }), interruption: { enabled: true } },
      maxToolSteps: 5,
    });

    let pendingLatency = { eou: 0, ttft: 0, ttfb: 0 };
    session.on(voice.AgentSessionEventTypes.MetricsCollected, (ev) => {
      const m = ev.metrics;
      if (m.type === 'eou_metrics') pendingLatency = { eou: m.endOfUtteranceDelayMs, ttft: 0, ttfb: 0 };
      if (m.type === 'llm_metrics' && !pendingLatency.ttft) pendingLatency.ttft = m.ttftMs;
      if (m.type === 'tts_metrics' && !pendingLatency.ttfb) pendingLatency.ttfb = m.ttfbMs;
    });

    session.on(voice.AgentSessionEventTypes.ConversationItemAdded, (ev) => {
      const item = ev.item;
      if (item.type !== 'message' || item.role !== 'assistant') return;
      const latency = pendingLatency.eou + pendingLatency.ttft + pendingLatency.ttfb;
      pendingLatency = { eou: 0, ttft: 0, ttfb: 0 };
      void core.onAgentTurn(item.textContent ?? '', latency > 0 ? Math.round(latency) : null);
    });

    session.on(voice.AgentSessionEventTypes.AgentStateChanged, (ev) => {
      if (core.state.ended && ev.newState === 'listening') setTimeout(() => ctx.shutdown('call ended'), 800);
    });

    session.on(voice.AgentSessionEventTypes.Close, () => ctx.shutdown('session closed'));

    ctx.addShutdownCallback(async () => {
      const result = await core.finish();
      if (meta.jobId) await outboundRepo.update(meta.jobId, { status: 'done', callId: core.callId });
      logger.info({ callId: core.callId, ...result }, 'Call finished');
    });

    await session.start({ agent: new OakwoodAgent(core), room: ctx.room });
  },
});

cli.runApp(new ServerOptions({ agent: fileURLToPath(import.meta.url), agentName: env.LIVEKIT_AGENT_NAME }));
