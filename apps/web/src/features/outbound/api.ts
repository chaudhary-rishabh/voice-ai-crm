import { api } from '@/lib/axios';
import type { OutboundJob } from './types';

export type CallPurpose = 'rent' | 'callback';
export type PhoneCallRequest = { residentId: number; purpose: CallPurpose; allowOutsideHours?: boolean };
export type PhoneCall = { roomName: string; jobId: number | null; phone: string };

export const outboundApi = {
  call: async (body: PhoneCallRequest) => (await api.post<{ data: PhoneCall }>('/outbound/call', body)).data.data,
  jobs: async () => (await api.get<{ data: OutboundJob[] }>('/outbound/jobs')).data.data,
  run: async () => (await api.post<{ data: { phoneDialing: boolean; jobs: OutboundJob[] } }>('/outbound/run')).data.data,
  optOut: async (phone: string) => {
    await api.post('/outbound/opt-outs', { phone });
  },
};
