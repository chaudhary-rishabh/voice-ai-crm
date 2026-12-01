import Link from 'next/link';
import type { ReactNode } from 'react';
import { Logo } from '@/components/logo';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-4 py-12">
      <div aria-hidden className="pointer-events-none absolute -top-48 left-1/2 size-[640px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,138,61,.28),transparent_62%)]" />
      <div className="relative w-full max-w-[400px]">
        <Link href="/" className="mb-8 flex justify-center" aria-label="Daysaver home">
          <Logo />
        </Link>
        <div className="rounded-lg bg-surface p-7 shadow-pop">{children}</div>
      </div>
    </div>
  );
}
