'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useLogin, useSignup } from '@/features/auth/hooks';
import { loginSchema, signupSchema, type SignupInput } from '@/features/auth/schemas';
import { AUTH_PLACEHOLDERS } from '@/features/auth/placeholders';
import { errorMessage } from '@/lib/axios';
import { useAuthModal, type AuthMode } from './auth-modal-store';

const COPY: Record<AuthMode, { title: string; sub: string; cta: string }> = {
  login: { title: 'Welcome back', sub: 'Sign in to your Daysaver workspace.', cta: 'Sign in' },
  signup: { title: 'Try Daysaver', sub: 'Create an account to explore the Oakwood demo workspace.', cta: 'Create account' },
};

export function AuthModal() {
  const { mode, open, close } = useAuthModal();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (mode && !d.open) d.showModal();
    if (!mode && d.open) d.close();
  }, [mode]);

  return (
    <dialog ref={dialog} className="am" aria-labelledby="am-title" onClose={close} onClick={(e) => e.target === e.currentTarget && close()}>
      {mode ? <AuthForm key={mode} mode={mode} onSwitch={open} onClose={close} /> : null}
    </dialog>
  );
}

function AuthForm({ mode, onSwitch, onClose }: { mode: AuthMode; onSwitch: (m: AuthMode) => void; onClose: () => void }) {
  const login = useLogin();
  const signup = useSignup();
  const mutation = mode === 'login' ? login : signup;
  const copy = COPY[mode];
  const form = useForm<SignupInput>({
    resolver: zodResolver(mode === 'login' ? (loginSchema as unknown as typeof signupSchema) : signupSchema),
    defaultValues: { name: '', email: '', password: '' },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    if (mode === 'login') await login.mutateAsync({ email: values.email, password: values.password });
    else await signup.mutateAsync(values);
    window.location.assign('/dashboard');
  });

  return (
    <form className="am-card" onSubmit={onSubmit} noValidate>
      <button type="button" className="am-x" aria-label="Close" onClick={onClose}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
      <h2 id="am-title" className="am-title">
        {copy.title}
      </h2>
      <p className="am-sub">{copy.sub}</p>
      {mode === 'signup' ? (
        <label className="am-field">
          <span>Name</span>
          <input autoComplete="name" placeholder={AUTH_PLACEHOLDERS.name} aria-invalid={!!errors.name} {...form.register('name')} />
          {errors.name ? <em>{errors.name.message}</em> : null}
        </label>
      ) : null}
      <label className="am-field">
        <span>Work email</span>
        <input type="email" autoComplete="email" placeholder={AUTH_PLACEHOLDERS.email} aria-invalid={!!errors.email} {...form.register('email')} />
        {errors.email ? <em>{errors.email.message}</em> : null}
      </label>
      <label className="am-field">
        <span>Password</span>
        <input
          type="password"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          placeholder={AUTH_PLACEHOLDERS.password[mode]}
          aria-invalid={!!errors.password}
          {...form.register('password')}
        />
        {errors.password ? <em>{errors.password.message}</em> : null}
      </label>
      {mutation.isError ? (
        <p className="am-error" role="alert">
          {errorMessage(mutation.error)}
        </p>
      ) : null}
      <button type="submit" className="btn btn-primary am-submit" disabled={mutation.isPending || mutation.isSuccess}>
        <span>{mutation.isPending || mutation.isSuccess ? 'One moment…' : copy.cta}</span>
      </button>
      <p className="am-switch">
        {mode === 'login' ? 'New here?' : 'Already have an account?'}{' '}
        <button type="button" onClick={() => onSwitch(mode === 'login' ? 'signup' : 'login')}>
          {mode === 'login' ? 'Create an account' : 'Sign in'}
        </button>
      </p>
    </form>
  );
}
