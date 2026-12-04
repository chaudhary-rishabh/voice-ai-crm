'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { FieldError, Input, Label } from '@/components/ui/input';
import { errorMessage } from '@/lib/axios';
import { useLogin, useSignup } from '../hooks';
import { AUTH_PLACEHOLDERS } from '../placeholders';
import { loginSchema, signupSchema, type SignupInput } from '../schemas';

export function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const router = useRouter();
  const next = useSearchParams().get('next');
  const login = useLogin();
  const signup = useSignup();
  const mutation = mode === 'login' ? login : signup;
  const form = useForm<SignupInput>({
    resolver: zodResolver(mode === 'login' ? (loginSchema as unknown as typeof signupSchema) : signupSchema),
    defaultValues: { name: '', email: '', password: '' },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    if (mode === 'login') await login.mutateAsync({ email: values.email, password: values.password });
    else await signup.mutateAsync(values);
    router.replace(next && next.startsWith('/') ? next : '/dashboard');
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {mode === 'signup' ? (
        <div className="space-y-1.5">
          <Label htmlFor="name">Name</Label>
          <Input id="name" autoComplete="name" placeholder={AUTH_PLACEHOLDERS.name} aria-invalid={!!errors.name} {...form.register('name')} />
          <FieldError message={errors.name?.message} />
        </div>
      ) : null}
      <div className="space-y-1.5">
        <Label htmlFor="email">Work email</Label>
        <Input id="email" type="email" autoComplete="email" placeholder={AUTH_PLACEHOLDERS.email} aria-invalid={!!errors.email} {...form.register('email')} />
        <FieldError message={errors.email?.message} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          placeholder={AUTH_PLACEHOLDERS.password[mode]}
          aria-invalid={!!errors.password}
          {...form.register('password')}
        />
        <FieldError message={errors.password?.message} />
      </div>
      {mutation.isError ? (
        <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
          {errorMessage(mutation.error)}
        </p>
      ) : null}
      <Button type="submit" size="lg" className="w-full" disabled={mutation.isPending}>
        {mutation.isPending ? 'One moment…' : mode === 'login' ? 'Sign in' : 'Create account'}
      </Button>
      <p className="text-center text-sm text-muted">
        {mode === 'login' ? (
          <>
            New here?{' '}
            <Link className="font-semibold text-accent-ink hover:underline" href="/signup">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{' '}
            <Link className="font-semibold text-accent-ink hover:underline" href="/login">
              Sign in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
