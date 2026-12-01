import { api } from '@/lib/axios';
import type { WorkOrder } from './types';

export const workOrdersApi = {
  list: async () => (await api.get<{ data: WorkOrder[] }>('/work-orders')).data.data,
};
