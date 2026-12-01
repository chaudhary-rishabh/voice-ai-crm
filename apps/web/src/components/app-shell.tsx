'use client';

import { BarChart3, Bot, Gauge, LogOut, Megaphone, PhoneCall, UserPlus, Users, Wrench } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useLogout } from '@/features/auth/hooks';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { Logo } from './logo';

const NAV = [
  { href: '/dashboard', label: 'Overview', icon: Gauge },
  { href: '/calls', label: 'Calls', icon: PhoneCall },
  { href: '/work-orders', label: 'Work orders', icon: Wrench },
  { href: '/residents', label: 'Residents', icon: Users },
  { href: '/leads', label: 'Leads', icon: UserPlus },
  { href: '/outbound', label: 'Rent calls', icon: Megaphone },
  { href: '/voice', label: 'Live agent', icon: Bot },
  { href: '/evals', label: 'Evals', icon: BarChart3 },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();

  const signOut = () => logout.mutate(undefined, { onSettled: () => window.location.assign('/') });

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[236px_1fr]">
      <aside className="sticky top-0 z-30 flex flex-col border-b border-line bg-surface/90 backdrop-blur lg:h-dvh lg:border-r lg:border-b-0">
        <div className="flex h-14 items-center justify-between px-5">
          <Link href="/dashboard" aria-label="Daysaver overview">
            <Logo />
          </Link>
        </div>
        <div className="hidden px-5 pb-3 lg:block">
          <div className="rounded-md bg-sunken px-3 py-2 ring-1 ring-line">
            <p className="text-xs text-muted">Workspace</p>
            <p className="truncate text-sm font-semibold">Oakwood Property Mgmt</p>
          </div>
        </div>
        <nav aria-label="Main" className="flex gap-1 overflow-x-auto px-3 pb-2 lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-sunken hover:text-ink',
                  active && 'bg-accent-soft text-accent-ink hover:bg-accent-soft hover:text-accent-ink',
                )}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden border-t border-line p-3 lg:block">
          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <div className="grid size-8 place-items-center rounded-full bg-accent-soft text-xs font-bold text-accent-ink">
              {user?.name.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user?.name}</p>
              <p className="truncate text-xs text-muted">{user?.email}</p>
            </div>
            <button onClick={signOut} className="rounded-sm p-1.5 text-muted hover:bg-sunken hover:text-ink" aria-label="Sign out" title="Sign out">
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>
      <main className="min-w-0 px-5 py-7 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-[1180px]">{children}</div>
      </main>
    </div>
  );
}

