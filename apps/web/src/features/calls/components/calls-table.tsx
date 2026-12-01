'use client';

import { Siren } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { DirectionLabel, ModeLabel, OutcomeBadge } from '@/components/status';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { ago, duration, phone } from '@/lib/format';
import type { CallListItem } from '../types';

const counterpart = (c: CallListItem) => {
  const number = c.direction === 'inbound' ? c.fromNumber : c.toNumber;
  return number ? phone(number) : 'Unknown number';
};

export function CallsTable({ calls, compact = false }: { calls: CallListItem[]; compact?: boolean }) {
  const router = useRouter();
  return (
    <Table>
      <thead>
        <tr>
          <Th>Caller</Th>
          <Th>Direction</Th>
          <Th>Outcome</Th>
          {compact ? null : <Th className="hidden md:table-cell">Summary</Th>}
          <Th className="text-right">Length</Th>
          <Th className="text-right">When</Th>
        </tr>
      </thead>
      <tbody>
        {calls.map((c) => (
          <Tr key={c.id} className="cursor-pointer" onClick={() => router.push(`/calls/${c.id}`)}>
            <Td>
              <a href={`/calls/${c.id}`} onClick={(e) => e.preventDefault()} className="flex items-center gap-2 font-medium">
                {c.escalated ? <Siren className="size-3.5 text-danger" aria-label="Escalated" /> : null}
                <span className="font-mono text-[13px]">{counterpart(c)}</span>
              </a>
              <ModeLabel mode={c.mode} />
            </Td>
            <Td>
              <DirectionLabel direction={c.direction} />
            </Td>
            <Td>
              <OutcomeBadge outcome={c.outcome} status={c.status} />
            </Td>
            {compact ? null : <Td className="hidden max-w-[360px] truncate text-muted md:table-cell">{c.summary ?? `${c.turns} turns so far`}</Td>}
            <Td className="text-right font-mono text-[13px] tabular">{duration(c.startedAt, c.endedAt)}</Td>
            <Td className="text-right text-[13px] whitespace-nowrap text-muted">{ago(c.startedAt)}</Td>
          </Tr>
        ))}
      </tbody>
    </Table>
  );
}
