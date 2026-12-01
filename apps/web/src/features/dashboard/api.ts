import { api } from '@/lib/axios';
import type { CallListItem } from '../calls/types';

export type DashboardStats = {
  callsToday: number;
  escalations7d: number;
  emergencies7d: number;
  openWorkOrders: number | null;
  emergencyWorkOrders: number | null;
  newLeads: number;
  totalLeads: number;
  recentCalls: CallListItem[];
};

export const dashboardApi = {
  stats: async () => (await api.get<{ data: DashboardStats }>('/dashboard/stats')).data.data,
};
