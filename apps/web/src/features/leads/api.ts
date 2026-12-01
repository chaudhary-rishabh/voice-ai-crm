import { api } from '@/lib/axios';
import type { CreateLeadInput } from './schemas';
import type { Lead, LeadStatus } from './types';

export const leadsApi = {
  list: async () => (await api.get<{ data: Lead[] }>('/leads')).data.data,
  create: async (input: CreateLeadInput) => (await api.post<{ data: Lead }>('/leads', input)).data.data,
  update: async ({ id, ...patch }: { id: number; status?: LeadStatus; notes?: string }) => (await api.patch<{ data: Lead }>(`/leads/${id}`, patch)).data.data,
};
