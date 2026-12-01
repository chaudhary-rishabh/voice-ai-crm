'use client';

import { useQuery } from '@tanstack/react-query';
import { callsApi } from './api';

export const useCalls = () => useQuery({ queryKey: ['calls'], queryFn: callsApi.list, refetchInterval: 10_000 });
export const useCall = (id: string) => useQuery({ queryKey: ['calls', id], queryFn: () => callsApi.get(id), refetchInterval: (q) => (q.state.data?.status === 'active' ? 3_000 : false) });
