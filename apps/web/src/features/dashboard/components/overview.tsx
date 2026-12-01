'use client';

import { Bot, PhoneCall, Siren, UserPlus, Wrench } from 'lucide-react';
import Link from 'next/link';
import { EmptyState, ErrorState, LoadingRows } from '@/components/states';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/stores/auth-store';
import { CallsTable } from '../../calls/components/calls-table';
import { useDashboardStats } from '../hooks';
import { Stat } from './stat';

export function Overview() {
  const user = useAuthStore((s) => s.user);
  const stats = useDashboardStats();
  const d = stats.data;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[34px] leading-tight tracking-[-0.02em]">Good to see you, {user?.name.split(' ')[0]}</h1>
          <p className="mt-1 text-sm text-muted">Here’s what the agent handled for Oakwood Terrace and Pine Ridge Lofts.</p>
        </div>
        <Button asChild>
          <Link href="/voice">
            <Bot />
            Talk to the agent
          </Link>
        </Button>
      </div>

      {stats.isError ? (
        <Card>
          <ErrorState error={stats.error} onRetry={() => stats.refetch()} />
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Calls today" value={d?.callsToday ?? null} icon={PhoneCall} note="Inbound and outbound" />
            <Stat
              label="Open work orders"
              value={d?.openWorkOrders ?? null}
              icon={Wrench}
              note={d?.emergencyWorkOrders ? `${d.emergencyWorkOrders} emergency` : d && d.openWorkOrders == null ? 'PMS unreachable right now' : 'No emergencies open'}
              alert={!!d?.emergencyWorkOrders}
            />
            <Stat label="Escalations, 7 days" value={d?.escalations7d ?? null} icon={Siren} note={d?.emergencies7d ? `${d.emergencies7d} ${d.emergencies7d === 1 ? 'emergency' : 'emergencies'}` : 'No emergencies'} alert={!!d?.emergencies7d} />
            <Stat label="New leads" value={d?.newLeads ?? null} icon={UserPlus} note={d ? `${d.totalLeads} total` : undefined} />
          </div>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Recent calls</CardTitle>
              <Link href="/calls" className="text-sm font-semibold text-accent-ink hover:underline">
                All calls
              </Link>
            </CardHeader>
            {!d ? (
              <LoadingRows rows={4} />
            ) : d.recentCalls.length ? (
              <CallsTable calls={d.recentCalls} compact />
            ) : (
              <EmptyState
                title="No calls yet"
                body="Place a test call as a resident and it will show up here with its transcript and tool calls."
                action={
                  <Button asChild size="sm">
                    <Link href="/voice">Start a test call</Link>
                  </Button>
                }
              />
            )}
          </Card>
        </>
      )}
    </>
  );
}
