'use client';

import { useQuery } from '@tanstack/react-query';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { authApi } from '@/features/auth/api';
import { refreshSession } from '@/lib/axios';
import { useAuthStore } from '@/stores/auth-store';

export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const setUser = useAuthStore((s) => s.setUser);

  const session = useQuery({
    queryKey: ['session'],
    queryFn: async () => {
      if (!useAuthStore.getState().accessToken) {
        const token = await refreshSession();
        if (!token) return null;
      }
      const user = await authApi.me();
      setUser(user);
      return user;
    },
    retry: false,
    staleTime: Infinity,
  });

  const signedOut = session.isSuccess && !session.data;
  const failed = session.isError;

  useEffect(() => {
    if (signedOut || failed) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [signedOut, failed, pathname, router]);

  if (!session.data) {
    return (
      <div className="grid min-h-dvh place-items-center" aria-busy="true">
        <div className="size-3 rounded-full bg-accent animate-pulse-ring" />
      </div>
    );
  }
  return <>{children}</>;
}
