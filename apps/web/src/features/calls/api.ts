import { api } from '@/lib/axios';
import type { CallDetail, CallListItem } from './types';

export const callsApi = {
  list: async () => (await api.get<{ data: CallListItem[] }>('/calls')).data.data,
  get: async (id: string) => (await api.get<{ data: CallDetail }>(`/calls/${id}`)).data.data,
};
