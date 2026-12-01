'use client';

import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from './api';

export const useDashboardStats = () => useQuery({ queryKey: ['dashboard'], queryFn: dashboardApi.stats, refetchInterval: 15_000 });
