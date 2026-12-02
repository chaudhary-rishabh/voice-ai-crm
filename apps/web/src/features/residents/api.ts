import { api } from '@/lib/axios';
import type { Resident } from './types';

export const residentsApi = {
  list: async () => (await api.get<{ data: Resident[] }>('/residents')).data.data,
  updatePhone: async ({ id, phone }: { id: number; phone: string }) => (await api.patch<{ data: Resident }>(`/residents/${id}/phone`, { phone })).data.data,
};
