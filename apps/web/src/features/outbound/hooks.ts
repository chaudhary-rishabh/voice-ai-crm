'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { outboundApi } from './api';

export const useOutboundJobs = () => useQuery({ queryKey: ['outbound'], queryFn: outboundApi.jobs, refetchInterval: 10_000 });

export function useRunOutbound() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: outboundApi.run, onSuccess: (r) => qc.setQueryData(['outbound'], r.jobs) });
}

export function useOptOut() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: outboundApi.optOut, onSuccess: () => qc.invalidateQueries({ queryKey: ['outbound'] }) });
}

export function usePhoneCall() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: outboundApi.call, onSuccess: () => qc.invalidateQueries({ queryKey: ['outbound'] }) });
}
