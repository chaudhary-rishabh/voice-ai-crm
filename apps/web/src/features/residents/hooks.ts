'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { residentsApi } from './api';

export const useResidents = () => useQuery({ queryKey: ['residents'], queryFn: residentsApi.list });

export function useUpdateResidentPhone() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: residentsApi.updatePhone, onSuccess: () => qc.invalidateQueries({ queryKey: ['residents'] }) });
}
