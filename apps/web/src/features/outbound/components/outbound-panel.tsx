'use client';

import { Clock, PhoneOff, Play, RefreshCcw, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { EmptyState, ErrorState, LoadingRows } from '@/components/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { errorMessage } from '@/lib/axios';
import { ago, humanize, money, phone } from '@/lib/format';
import { useOptOut, useOutboundJobs, useRunOutbound } from '../hooks';
import type { OutboundJob } from '../types';

const RULES = [
  { icon: RefreshCcw, text: 'Re-checks the live balance before every call. The overdue report is from last night.' },
  { icon: Clock, text: 'Calls only between 8 AM and 9 PM in the resident’s own time zone.' },
  { icon: PhoneOff, text: 'Skips anyone on the opt-out list, and stops after 3 attempts.' },
  { icon: ShieldCheck, text: 'Confirms identity before saying anything about money.' },
];

const STATUS_TONE: Record<OutboundJob['status'], 'ok' | 'accent' | 'danger' | 'neutral' | 'warn'> = {
  queued: 'accent',
  dialing: 'accent',
  done: 'ok',
  skipped: 'neutral',
  failed: 'danger',
};

export function OutboundPanel() {
  const jobs = useOutboundJobs();
  const run = useRunOutbound();
  const optOut = useOptOut();

  const start = () =>
    run.mutate(undefined, {
      onSuccess: (r) => {
        const queued = r.jobs.filter((j) => j.status === 'queued' || j.status === 'dialing').length;
        toast.success(r.phoneDialing ? `Dialing ${queued} residents` : `${queued} calls queued. Phone dialing is off, so use Live agent to simulate them.`);
      },
      onError: (err) => toast.error(errorMessage(err)),
    });

  return (
    <>
      <PageHeader
        title="Rent calls"
        description="The agent calls residents with overdue rent, confirms who it’s talking to, and records a promise to pay."
        actions={
          <Button onClick={start} disabled={run.isPending}>
            <Play />
            {run.isPending ? 'Checking balances…' : 'Run rent calls'}
          </Button>
        }
      />
      <Card className="mb-6">
        <CardBody className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {RULES.map(({ icon: Icon, text }) => (
            <p key={text} className="flex items-start gap-2.5 text-sm text-muted">
              <Icon className="mt-0.5 size-4 shrink-0 text-accent" />
              {text}
            </p>
          ))}
        </CardBody>
      </Card>
      <Card>
        {jobs.isPending ? (
          <LoadingRows />
        ) : jobs.isError ? (
          <ErrorState error={jobs.error} onRetry={() => jobs.refetch()} />
        ) : jobs.data.length ? (
          <Table>
            <thead>
              <tr>
                <Th>Resident</Th>
                <Th className="text-right">Live balance</Th>
                <Th>Status</Th>
                <Th>Attempts</Th>
                <Th className="text-right">Checked</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {jobs.data.map((j) => (
                <Tr key={j.id}>
                  <Td>
                    <p className="font-medium">{j.residentName ?? `Resident ${j.residentPmsId}`}</p>
                    <p className="font-mono text-xs text-muted">{phone(j.phone)}</p>
                  </Td>
                  <Td className="text-right font-mono text-[13px] tabular">{money(j.balanceCents)}</Td>
                  <Td>
                    <Badge tone={STATUS_TONE[j.status]}>{humanize(j.status)}</Badge>
                    {j.skipReason ? <p className="mt-1 text-xs text-muted">{humanize(j.skipReason)}</p> : null}
                  </Td>
                  <Td className="font-mono text-[13px]">{j.attempts}</Td>
                  <Td className="text-right text-[13px] whitespace-nowrap text-muted">{ago(j.scheduledAt)}</Td>
                  <Td className="text-right">
                    {j.phone && j.skipReason !== 'opted_out' ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={optOut.isPending}
                        onClick={() => optOut.mutate(j.phone!, { onSuccess: () => toast.success(`${phone(j.phone)} won’t be called again`) })}
                      >
                        Opt out
                      </Button>
                    ) : null}
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <EmptyState title="No rent calls yet" body="Run rent calls to check every overdue resident against the rules above." />
        )}
      </Card>
    </>
  );
}
