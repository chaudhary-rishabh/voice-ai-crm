'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { voiceApi } from './api';

export const useVoiceStatus = () => useQuery({ queryKey: ['voice-status'], queryFn: voiceApi.status, staleTime: 60_000 });
export const useVoiceToken = () => useMutation({ mutationFn: voiceApi.token });
