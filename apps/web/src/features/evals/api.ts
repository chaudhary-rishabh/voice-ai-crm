import { api } from '@/lib/axios';
import type { EvalRun, EvalRunDetail } from './types';

export const evalsApi = {
  runs: async () => (await api.get<{ data: EvalRun[] }>('/evals/runs')).data.data,
  run: async (id: number) => (await api.get<{ data: EvalRunDetail }>(`/evals/runs/${id}`)).data.data,
};
