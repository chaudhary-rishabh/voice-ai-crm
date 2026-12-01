'use client';

import { NativeSelect } from '@/components/ui/input';
import { money } from '@/lib/format';
import type { Resident } from '../../residents/types';

export type Scenario = { direction: 'inbound'; residentId: number | null } | { direction: 'outbound'; residentId: number };

export function CallerPicker({ residents, scenario, onChange }: { residents: Resident[]; scenario: Scenario; onChange: (s: Scenario) => void }) {
  const overdue = residents.filter((r) => (r.balanceCents ?? 0) > 0 && r.status === 'current');
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <button
        type="button"
        onClick={() => onChange({ direction: 'inbound', residentId: residents[0]?.id ?? null })}
        aria-pressed={scenario.direction === 'inbound'}
        className="rounded-lg p-4 text-left ring-1 ring-line-strong transition-colors hover:bg-sunken aria-pressed:bg-accent-soft aria-pressed:ring-2 aria-pressed:ring-accent"
      >
        <p className="font-semibold">Call as a resident</p>
        <p className="mt-0.5 text-sm text-muted">Report a repair, ask about a balance, or ring as a stranger.</p>
      </button>
      <button
        type="button"
        onClick={() => overdue[0] && onChange({ direction: 'outbound', residentId: overdue[0].id })}
        aria-pressed={scenario.direction === 'outbound'}
        disabled={!overdue.length}
        className="rounded-lg p-4 text-left ring-1 ring-line-strong transition-colors hover:bg-sunken disabled:opacity-50 aria-pressed:bg-accent-soft aria-pressed:ring-2 aria-pressed:ring-accent"
      >
        <p className="font-semibold">Simulate a rent call</p>
        <p className="mt-0.5 text-sm text-muted">The agent calls you about an overdue balance.</p>
      </button>
      <label className="sm:col-span-2">
        <span className="mb-1.5 block text-[13px] font-semibold">{scenario.direction === 'inbound' ? 'Calling from the number of' : 'Agent is calling'}</span>
        <NativeSelect
          className="h-10 w-full"
          value={scenario.residentId ?? 'unknown'}
          onChange={(e) => {
            const v = e.target.value;
            if (scenario.direction === 'inbound') onChange({ direction: 'inbound', residentId: v === 'unknown' ? null : Number(v) });
            else onChange({ direction: 'outbound', residentId: Number(v) });
          }}
        >
          {scenario.direction === 'inbound' ? <option value="unknown">An unknown number (prospect)</option> : null}
          {(scenario.direction === 'inbound' ? residents : overdue).map((r) => (
            <option key={r.id} value={r.id}>
              {r.firstName} {r.lastName}, unit {r.unitNumber}
              {r.status === 'past' ? ' (moved out)' : ''}
              {scenario.direction === 'outbound' ? `, owes ${money(r.balanceCents)}` : ''}
            </option>
          ))}
        </NativeSelect>
      </label>
    </div>
  );
}
