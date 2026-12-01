import type { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export function Stat({ label, value, note, icon: Icon, alert }: { label: string; value: number | string | null; note?: string; icon: LucideIcon; alert?: boolean }) {
  return (
    <Card className="px-5 py-4">
      <div className="flex items-center justify-between text-sm text-muted">
        {label}
        <Icon className={cn('size-4', alert ? 'text-danger' : 'text-accent')} />
      </div>
      <p className="mt-2 font-display text-[38px] leading-none tracking-tight tabular">{value ?? '—'}</p>
      {note ? <p className={cn('mt-2 text-xs', alert ? 'font-semibold text-danger' : 'text-faint')}>{note}</p> : null}
    </Card>
  );
}
