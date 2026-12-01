'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth-store';
import { authApi } from './api';

export function useLogin() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({ mutationFn: authApi.login, onSuccess: (s) => setSession(s.accessToken, s.user) });
}

export function useSignup() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({ mutationFn: authApi.signup, onSuccess: (s) => setSession(s.accessToken, s.user) });
}

export function useLogout() {
  const clear = useAuthStore((s) => s.clear);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      clear();
      qc.clear();
    },
  });
}
