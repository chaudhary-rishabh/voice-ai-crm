import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AuthForm } from '@/features/auth/components/auth-form';

export const metadata: Metadata = { title: 'Create account' };

export default function SignupPage() {
  return (
    <>
      <h1 className="font-display text-[28px] leading-tight tracking-tight">Create your account</h1>
      <p className="mt-1 mb-6 text-sm text-muted">You’ll land in the Oakwood demo workspace.</p>
      <Suspense>
        <AuthForm mode="signup" />
      </Suspense>
    </>
  );
}
