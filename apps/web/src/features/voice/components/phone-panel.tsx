'use client';

import { PhoneIncoming, PhoneOutgoing } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { NativeSelect } from '@/components/ui/input';
import { errorCode, errorMessage } from '@/lib/axios';
import { money, phone } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { CallPurpose } from '../../outbound/api';
import { usePhoneCall } from '../../outbound/hooks';
import type { Resident } from '../../residents/types';
import type { VoiceStatus } from '../api';

const PURPOSES: { value: CallPurpose; label: string; hint: string }[] = [
  { value: 'callback', label: 'Check in', hint: 'Asks how things are and handles repairs or questions.' },
  { value: 'rent', label: 'Rent reminder', hint: 'Verifies identity, then discusses the overdue balance.' },
];

export function PhonePanel({ status, residents }: { status: VoiceStatus; residents: Resident[] }) {
  const current = residents.filter((r) => r.status === 'current');
  const [residentId, setResidentId] = useState<number | null>(current[0]?.id ?? null);
  const [purpose, setPurpose] = useState<CallPurpose>('callback');
  const call = usePhoneCall();

  const resident = current.find((r) => r.id === residentId);
  const owes = (resident?.balanceCents ?? 0) > 0;
  const outsideHours = errorCode(call.error) === 'OUTSIDE_CALLING_HOURS';

  const dial = (allowOutsideHours = false) => {
    if (!residentId) return;
    call.mutate({ residentId, purpose, allowOutsideHours });
  };

  if (!status.phoneConfigured) {
    return (
      <div className="py-6 text-center">
        <p className="font-semibold">Phone calling isn’t set up on this server</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted">
          Add the Twilio account SID, auth token and LiveKit SIP URI to the API, then run the telephony setup script. It buys a number and connects it to the agent.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <section className="flex items-start gap-4 rounded-lg bg-sunken p-4 ring-1 ring-line">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
          <PhoneIncoming className="size-5" />
        </span>
        <div>
          <p className="text-sm text-muted">Residents call</p>
          <p className="font-mono text-xl font-semibold tabular">{phone(status.phoneNumber)}</p>
          <p className="mt-1 text-sm text-muted">
            Callers are matched by their number. To be recognised as a resident, put your own number on them in{' '}
            <Link href="/residents" className="font-semibold text-accent underline-offset-2 hover:underline">
              Residents
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="grid gap-4">
        <div className="flex items-center gap-2">
          <PhoneOutgoing className="size-4 text-accent" />
          <h3 className="font-semibold">Have the agent call a resident</h3>
        </div>

        <label>
          <span className="mb-1.5 block text-[13px] font-semibold">Resident</span>
          <NativeSelect
            className="h-10 w-full"
            value={residentId ?? ''}
            onChange={(e) => {
              setResidentId(Number(e.target.value));
              call.reset();
            }}
          >
            {current.map((r) => (
              <option key={r.id} value={r.id}>
                {r.firstName} {r.lastName}, unit {r.unitNumber}, {phone(r.phoneE164)}
                {(r.balanceCents ?? 0) > 0 ? `, owes ${money(r.balanceCents)}` : ''}
              </option>
            ))}
          </NativeSelect>
        </label>

        <fieldset className="grid gap-2 sm:grid-cols-2">
          <legend className="mb-1.5 text-[13px] font-semibold">Reason for the call</legend>
          {PURPOSES.map((p) => {
            const disabled = p.value === 'rent' && !owes;
            return (
              <button
                key={p.value}
                type="button"
                disabled={disabled}
                aria-pressed={purpose === p.value}
                onClick={() => {
                  setPurpose(p.value);
                  call.reset();
                }}
                className="rounded-lg p-3 text-left ring-1 ring-line-strong transition-colors hover:bg-sunken disabled:opacity-50 aria-pressed:bg-accent-soft aria-pressed:ring-2 aria-pressed:ring-accent"
              >
                <p className="text-sm font-semibold">{p.label}</p>
                <p className="mt-0.5 text-[13px] text-muted">{disabled ? 'No balance due for this resident.' : p.hint}</p>
              </button>
            );
          })}
        </fieldset>

        <div className="flex flex-wrap items-center gap-3">
          <Button size="lg" onClick={() => dial()} disabled={!resident || call.isPending || (purpose === 'rent' && !owes)}>
            {call.isPending ? 'Dialing…' : `Call ${resident ? resident.firstName : 'resident'}`}
          </Button>
          {call.isSuccess ? (
            <p className="text-sm text-ok" role="status">
              Ringing {phone(call.data.phone)}. The call appears under Calls once it’s answered.
            </p>
          ) : null}
        </div>

        {call.isError ? (
          <div className={cn('rounded-md p-3 text-sm', outsideHours ? 'bg-sunken ring-1 ring-line' : 'text-danger')} role="alert">
            <p>{errorMessage(call.error)}</p>
            {outsideHours ? (
              <Button variant="secondary" size="sm" className="mt-2" onClick={() => dial(true)} disabled={call.isPending}>
                Call anyway, I’m testing
              </Button>
            ) : null}
          </div>
        ) : null}
      </section>
    </div>
  );
}
