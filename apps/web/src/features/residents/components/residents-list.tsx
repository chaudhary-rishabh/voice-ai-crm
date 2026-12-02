'use client';

import { PageHeader } from '@/components/page-header';
import { EmptyState, ErrorState, LoadingRows } from '@/components/states';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { money, phone } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useResidents } from '../hooks';
import { EditPhoneDialog } from './edit-phone-dialog';

export function ResidentsList() {
  const residents = useResidents();
  return (
    <>
      <PageHeader title="Residents" description="Synced from the PMS. Balances are live, not from last night’s report." />
      <Card>
        {residents.isPending ? (
          <LoadingRows rows={8} />
        ) : residents.isError ? (
          <ErrorState error={residents.error} onRetry={() => residents.refetch()} />
        ) : residents.data.length ? (
          <Table>
            <thead>
              <tr>
                <Th>Resident</Th>
                <Th>Unit</Th>
                <Th>Phone</Th>
                <Th>Status</Th>
                <Th className="text-right">Balance</Th>
              </tr>
            </thead>
            <tbody>
              {residents.data.map((r) => (
                <Tr key={r.id}>
                  <Td>
                    <p className="font-medium">
                      {r.firstName} {r.lastName}
                    </p>
                    <p className="text-xs text-muted">{r.email ?? 'No email'}</p>
                  </Td>
                  <Td>
                    <p className="font-mono text-[13px]">{r.unitNumber}</p>
                    <p className="text-xs text-muted">{r.propertyName}</p>
                  </Td>
                  <Td>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[13px]">
                      {phone(r.phoneE164)}
                      <EditPhoneDialog resident={r} />
                    </span>
                  </Td>
                  <Td>
                    <Badge tone={r.status === 'current' ? 'ok' : 'neutral'}>{r.status === 'current' ? 'Current' : 'Past'}</Badge>
                  </Td>
                  <Td className={cn('text-right font-mono text-[13px] tabular', (r.balanceCents ?? 0) > 0 && 'font-semibold text-danger')}>{money(r.balanceCents)}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <EmptyState title="No residents" body="Run the seed script to load the demo portfolio: pnpm --filter api db:seed" />
        )}
      </Card>
    </>
  );
}
