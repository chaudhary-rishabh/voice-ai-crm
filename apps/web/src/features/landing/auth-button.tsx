'use client';

import type { ReactNode } from 'react';
import { useAuthModal, type AuthMode } from './auth-modal-store';

export function AuthButton({ mode, className, children }: { mode: AuthMode; className?: string; children: ReactNode }) {
  const open = useAuthModal((s) => s.open);
  return (
    <button type="button" className={className} onClick={() => open(mode)}>
      {children}
    </button>
  );
}
