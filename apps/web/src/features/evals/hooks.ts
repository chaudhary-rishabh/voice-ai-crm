'use client';

import { useQuery } from '@tanstack/react-query';
import { evalsApi } from './api';

export const useEvalRuns = () => useQuery({ queryKey: ['evals'], queryFn: evalsApi.runs });
export const useEvalRun = (id: number | null) => useQuery({ queryKey: ['evals', id], queryFn: () => evalsApi.run(id!), enabled: id != null });
