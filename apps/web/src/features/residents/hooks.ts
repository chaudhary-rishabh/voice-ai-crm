'use client';

import { useQuery } from '@tanstack/react-query';
import { residentsApi } from './api';

export const useResidents = () => useQuery({ queryKey: ['residents'], queryFn: residentsApi.list });
