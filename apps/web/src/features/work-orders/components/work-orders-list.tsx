'use client';

import { Bot } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { EmptyState, ErrorState, LoadingRows } from '@/components/states';
import { PriorityBadge } from '@/components/status';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { ago, humanize } from '@/lib/format';
import { useWorkOrders } from '../hooks';

export function WorkOrdersList() {
  const orders = useWorkOrders();
  return (
    <>
      <PageHeader title="Work orders" description="Read live from the property management system. The agent creates these during calls, once per call, even when the PMS times out." />
      <Card>
        {orders.isPending ? (
          <LoadingRows />
        ) : orders.isError ? (
          <ErrorState error={orders.error} onRetry={() => orders.refetch()} />
        ) : orders.data.length ? (
          <Table>
            <thead>
              <tr>
                <Th className="w-16">#</Th>
                <Th>Issue</Th>
                <Th>Unit</Th>
                <Th>Priority</Th>
                <Th>Status</Th>
                <Th className="text-right">Opened</Th>
              </tr>
            </thead>
            <tbody>
              {orders.data.map((w) => (
                <Tr key={w.id}>
                  <Td className="font-mono text-[13px] text-muted">{w.id}</Td>
                  <Td className="max-w-[420px]">
                    <p className="truncate font-medium">{w.description}</p>
                    <p className="text-xs text-muted">
                      {humanize(w.category)}
                      {w.residentName ? ` · ${w.residentName}` : ''}
                      {w.permissionToEnter ? ' · OK to enter' : ''}
                    </p>
                  </Td>
                  <Td>
                    <p className="font-mono text-[13px]">{w.unitNumber ?? w.unitId}</p>
                    <p className="text-xs text-muted">{w.propertyName}</p>
                  </Td>
                  <Td>
                    <PriorityBadge priority={w.priority} />
                  </Td>
                  <Td>
                    <Badge tone={w.status === 'done' ? 'ok' : w.status === 'scheduled' ? 'accent' : 'neutral'}>{humanize(w.status)}</Badge>
                  </Td>
                  <Td className="text-right text-[13px] whitespace-nowrap text-muted">{ago(w.createdAt)}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <EmptyState title="No work orders" body="Call the agent as a resident and report a maintenance issue to create one." action={<Bot className="size-5 text-faint" />} />
        )}
      </Card>
    </>
  );
}
