import { api } from '@/lib/axios';
import type { Resident } from './types';

export const residentsApi = {
  list: async () => (await api.get<{ data: Resident[] }>('/residents')).data.data,
};
