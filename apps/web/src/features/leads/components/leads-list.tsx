'use client';

import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { EmptyState, ErrorState, LoadingRows } from '@/components/states';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { NativeSelect } from '@/components/ui/input';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { errorMessage } from '@/lib/axios';
import { ago, humanize, phone } from '@/lib/format';
import { useLeads, useUpdateLead } from '../hooks';
import { LEAD_STATUSES, type LeadStatus } from '../types';
import { NewLeadDialog } from './lead-form';

export function LeadsList() {
  const leads = useLeads();
  const update = useUpdateLead();

  const changeStatus = (id: number, status: LeadStatus) =>
    update.mutate({ id, status }, { onError: (err) => toast.error(errorMessage(err)) });

  return (
    <>
      <PageHeader title="Leads" description="Prospects who called about a vacancy or were added by your team." actions={<NewLeadDialog />} />
      <Card>
        {leads.isPending ? (
          <LoadingRows />
        ) : leads.isError ? (
          <ErrorState error={leads.error} onRetry={() => leads.refetch()} />
        ) : leads.data.length ? (
          <Table>
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Looking for</Th>
                <Th>Source</Th>
                <Th>Status</Th>
                <Th className="text-right">Added</Th>
              </tr>
            </thead>
            <tbody>
              {leads.data.map((l) => (
                <Tr key={l.id}>
                  <Td>
                    <p className="font-medium">{l.name}</p>
                    <p className="font-mono text-xs text-muted">{l.phone ? phone(l.phone) : (l.email ?? '—')}</p>
                  </Td>
                  <Td className="max-w-[320px] text-muted">
                    <p className="truncate">{l.interest ?? '—'}</p>
                    {l.notes ? <p className="truncate text-xs text-faint">{l.notes}</p> : null}
                  </Td>
                  <Td>
                    <Badge tone={l.source === 'call' ? 'accent' : 'neutral'}>{l.source === 'call' ? 'Agent call' : 'Manual'}</Badge>
                  </Td>
                  <Td>
                    <NativeSelect aria-label={`Status for ${l.name}`} value={l.status} onChange={(e) => changeStatus(l.id, e.target.value as LeadStatus)}>
                      {LEAD_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {humanize(s)}
                        </option>
                      ))}
                    </NativeSelect>
                  </Td>
                  <Td className="text-right text-[13px] whitespace-nowrap text-muted">{ago(l.createdAt)}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <EmptyState title="No leads yet" body="Call as an unknown number and ask about a one-bedroom. The agent will add you here." action={<NewLeadDialog />} />
        )}
      </Card>
    </>
  );
}
