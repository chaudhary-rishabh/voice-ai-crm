'use client';

import { useQuery } from '@tanstack/react-query';
import { workOrdersApi } from './api';

export const useWorkOrders = () => useQuery({ queryKey: ['work-orders'], queryFn: workOrdersApi.list, refetchInterval: 15_000 });
