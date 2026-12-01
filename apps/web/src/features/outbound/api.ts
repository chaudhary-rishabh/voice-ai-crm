import { api } from '@/lib/axios';
import type { OutboundJob } from './types';

export const outboundApi = {
  jobs: async () => (await api.get<{ data: OutboundJob[] }>('/outbound/jobs')).data.data,
  run: async () => (await api.post<{ data: { phoneDialing: boolean; jobs: OutboundJob[] } }>('/outbound/run')).data.data,
  optOut: async (phone: string) => {
    await api.post('/outbound/opt-outs', { phone });
  },
};
