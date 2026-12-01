import { ArrowDownLeft, ArrowUpRight, Siren } from 'lucide-react';
import { humanize } from '@/lib/format';
import { Badge } from './ui/badge';

const OUTCOME_TONE: Record<string, 'ok' | 'accent' | 'danger' | 'warn' | 'neutral'> = {
  work_order_created: 'ok',
  promise_to_pay: 'ok',
  lead_created: 'ok',
  resolved: 'neutral',
  no_action: 'neutral',
  escalated: 'danger',
  voicemail: 'warn',
};

export function OutcomeBadge({ outcome, status }: { outcome: string | null; status?: string }) {
  if (status === 'active') return <Badge tone="accent">Live</Badge>;
  if (!outcome) return <Badge>—</Badge>;
  return <Badge tone={OUTCOME_TONE[outcome] ?? 'neutral'}>{humanize(outcome)}</Badge>;
}

export function PriorityBadge({ priority }: { priority: 'emergency' | 'urgent' | 'routine' }) {
  if (priority === 'emergency')
    return (
      <Badge tone="danger">
        <Siren className="size-3" />
        Emergency
      </Badge>
    );
  return <Badge tone={priority === 'urgent' ? 'warn' : 'neutral'}>{humanize(priority)}</Badge>;
}

export function DirectionLabel({ direction }: { direction: 'inbound' | 'outbound' }) {
  const Icon = direction === 'inbound' ? ArrowDownLeft : ArrowUpRight;
  return (
    <span className="inline-flex items-center gap-1.5 text-muted">
      <Icon className="size-3.5" />
      {direction === 'inbound' ? 'Inbound' : 'Outbound'}
    </span>
  );
}

export function ModeLabel({ mode }: { mode: string }) {
  const label = { browser: 'Browser', phone: 'Phone', text: 'Text', text_eval: 'Eval' }[mode] ?? mode;
  return <span className="text-xs text-faint">{label}</span>;
}
