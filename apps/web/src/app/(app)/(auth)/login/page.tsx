import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AuthForm } from '@/features/auth/components/auth-form';

export const metadata: Metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <>
      <h1 className="font-display text-[28px] leading-tight tracking-tight">Welcome back</h1>
      <p className="mt-1 mb-6 text-sm text-muted">The demo account is filled in for you.</p>
      <Suspense>
        <AuthForm mode="login" />
      </Suspense>
    </>
  );
}
