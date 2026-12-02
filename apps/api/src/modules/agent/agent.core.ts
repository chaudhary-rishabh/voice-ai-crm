import { callsRepo } from '../calls/calls.repo.js';
import { createPmsClient, type PmsClientOptions } from '../pms-client/pms-client.js';
import { SAFETY_MESSAGE, VOICEMAIL_MESSAGE, detectEmergency, detectVoicemail } from './agent.policies.js';
import { INBOUND_GREETING, buildInstructions, outboundGreeting } from './agent.prompts.js';
import { createSessionState, type CallDirection, type CallMode, type CallPurpose, type SessionState } from './agent.session.js';
import { escalateEmergency, runTool } from './agent.tools.js';

export type StartCallInput = {
  direction: CallDirection;
  purpose?: CallPurpose;
  mode: CallMode;
  callerPhone?: string | null;
  targetResidentId?: number | null;
  toNumber?: string | null;
  pms?: PmsClientOptions;
};

export type CallerTurnOutcome = { say?: string; endNow?: boolean };

export class AgentCore {
  private constructor(public state: SessionState) {}

  static async start(input: StartCallInput) {
    const call = await callsRepo.create({
      direction: input.direction,
      mode: input.mode,
      fromNumber: input.direction === 'inbound' ? input.callerPhone ?? null : null,
      toNumber: input.direction === 'outbound' ? input.toNumber ?? null : null,
      residentPmsId: input.targetResidentId ?? null,
    });
    const state = createSessionState({ callId: call.id, direction: input.direction, purpose: input.purpose, mode: input.mode, callerPhone: input.callerPhone, targetResidentId: input.targetResidentId, pms: input.pms });
    return new AgentCore(state);
  }

  get callId() {
    return this.state.callId;
  }

  instructions() {
    return buildInstructions(this.state);
  }

  async openingLine() {
    if (this.state.direction === 'inbound') return INBOUND_GREETING;
    const target = this.state.targetResidentId ? await createPmsClient(this.state.pms).getResident(this.state.targetResidentId) : null;
    if (target) await callsRepo.update(this.callId, { toNumber: target.phoneE164 });
    return outboundGreeting(target?.firstName ?? 'the resident');
  }

  async onCallerTurn(text: string): Promise<CallerTurnOutcome> {
    await callsRepo.addTurn({ callId: this.callId, speaker: 'caller', text });
    if (this.state.direction === 'outbound' && !this.state.identityVerified && detectVoicemail(text)) {
      this.state.voicemail = true;
      this.state.ended = true;
      return { say: VOICEMAIL_MESSAGE, endNow: true };
    }
    if (!this.state.emergency) {
      const hit = detectEmergency(text);
      if (hit.emergency) {
        this.state.emergency = true;
        this.state.emergencyReason = hit.reason;
        await escalateEmergency(this.state, hit.reason!);
        return { say: SAFETY_MESSAGE };
      }
    }
    return {};
  }

  async onAgentTurn(text: string, latencyMs?: number | null) {
    if (!text.trim()) return;
    await callsRepo.addTurn({ callId: this.callId, speaker: 'agent', text, latencyMs: latencyMs ?? null });
  }

  tool(name: string, args: unknown) {
    return runTool(this.state, name, args);
  }

  async finish() {
    const s = this.state;
    if (s.emergency && s.identityVerified && !s.workOrderId) {
      await runTool(s, 'createWorkOrder', { category: 'other', description: `Emergency reported on call: ${s.emergencyReason}`, permissionToEnter: true, unitReadBackConfirmed: true });
    }
    const outcome = s.voicemail
      ? 'voicemail'
      : s.workOrderId
        ? 'work_order_created'
        : s.promiseRecorded
          ? 'promise_to_pay'
          : s.leadId
            ? 'lead_created'
            : s.escalated
              ? 'escalated'
              : s.identityVerified
                ? 'resolved'
                : 'no_action';
    const parts = [
      s.residentName ? `${s.residentName}, unit ${s.residentUnit}.` : s.leadId ? 'New prospect.' : s.direction === 'inbound' ? 'Caller not verified.' : 'Resident not verified.',
      s.emergency ? `Emergency (${s.emergencyReason}) escalated to on-call.` : '',
      s.workOrderId ? `Work order #${s.workOrderId} created.` : s.workOrderPending ? 'Work order creation pending (PMS unavailable).' : '',
      s.promiseRecorded ? 'Promise to pay recorded.' : '',
      s.leadId ? `Lead #${s.leadId} created.` : '',
      s.escalated && !s.emergency ? 'Escalated to staff.' : '',
      s.voicemail ? 'Reached voicemail, left a neutral message.' : '',
    ].filter(Boolean);
    await callsRepo.update(this.callId, { status: 'completed', outcome, summary: parts.join(' '), endedAt: new Date() });
    return { outcome, summary: parts.join(' ') };
  }
}
