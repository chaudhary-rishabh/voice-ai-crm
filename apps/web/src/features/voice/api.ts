import { api } from '@/lib/axios';

export type VoiceStatus = { voiceConfigured: boolean; phoneConfigured: boolean; phoneNumber: string | null };
export type VoiceSession = { serverUrl: string; roomName: string; token: string };
export type VoiceTokenRequest = { direction: 'inbound' | 'outbound'; residentId?: number | null };

export const voiceApi = {
  status: async () => (await api.get<{ data: VoiceStatus }>('/voice/status')).data.data,
  token: async (body: VoiceTokenRequest) => (await api.post<{ data: VoiceSession }>('/voice/token', body)).data.data,
};

export type AgentState = {
  callId: string;
  identityVerified: boolean;
  residentName: string | null;
  residentUnit: string | null;
  emergency: boolean;
  emergencyReason: string | null;
  workOrderId: number | null;
  workOrderPending: boolean;
  promiseRecorded: boolean;
  leadId: number | null;
  escalated: boolean;
  ended: boolean;
};
export type ChatTool = { name: string; status: 'ok' | 'error' | 'blocked' };
export type ChatStart = { direction: 'inbound' | 'outbound'; callerPhone?: string | null; residentId?: number };
export type ChatTurn = { callId: string; reply: string; ended: boolean; state: AgentState; latencyMs?: number; tools?: ChatTool[] };
export type ChatEnd = { callId: string; ended: true; outcome: string; summary: string };

export const agentChatApi = {
  start: async (body: ChatStart) => (await api.post<{ data: ChatTurn }>('/agent/chat', body)).data.data,
  say: async (callId: string, message: string) => (await api.post<{ data: ChatTurn }>('/agent/chat', { callId, message })).data.data,
  end: async (callId: string) => (await api.post<{ data: ChatEnd }>('/agent/chat', { callId, end: true })).data.data,
};
