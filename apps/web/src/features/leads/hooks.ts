'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { leadsApi } from './api';
import type { Lead } from './types';

export const useLeads = () => useQuery({ queryKey: ['leads'], queryFn: leadsApi.list });

export function useCreateLead() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: leadsApi.create, onSuccess: () => qc.invalidateQueries({ queryKey: ['leads'] }) });
}

export function useUpdateLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: leadsApi.update,
    onMutate: async (patch) => {
      await qc.cancelQueries({ queryKey: ['leads'] });
      const previous = qc.getQueryData<Lead[]>(['leads']);
      qc.setQueryData<Lead[]>(['leads'], (old) => old?.map((l) => (l.id === patch.id ? { ...l, ...patch } : l)));
      return { previous };
    },
    onError: (_err, _patch, ctx) => qc.setQueryData(['leads'], ctx?.previous),
    onSettled: () => qc.invalidateQueries({ queryKey: ['leads'] }),
  });
}
