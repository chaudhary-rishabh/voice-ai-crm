'use client';

import { ArrowLeft, Ban, Check, Siren, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { ErrorState, LoadingRows } from '@/components/states';
import { DirectionLabel, ModeLabel, OutcomeBadge } from '@/components/status';
import { Badge } from '@/components/ui/badge';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card';
import { dateTime, day, duration, money, phone } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useCall } from '../hooks';
import type { CallDetail as Call, ToolCall } from '../types';

export function CallDetail({ id }: { id: string }) {
  const call = useCall(id);

  return (
    <>
      <Link href="/calls" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="size-4" />
        Calls
      </Link>
      {call.isPending ? (
        <Card>
          <LoadingRows rows={6} />
        </Card>
      ) : call.isError ? (
        <Card>
          <ErrorState error={call.error} onRetry={() => call.refetch()} />
        </Card>
      ) : (
        <Detail call={call.data} />
      )}
    </>
  );
}

function Detail({ call }: { call: Call }) {
  const number = call.direction === 'inbound' ? call.fromNumber : call.toNumber;
  return (
    <>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[34px] leading-tight tracking-[-0.02em]">{number ? phone(number) : 'Unknown number'}</h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-sm">
            <DirectionLabel direction={call.direction} />
            <ModeLabel mode={call.mode} />
            <span className="text-muted">{dateTime(call.startedAt)}</span>
            <span className="font-mono text-[13px] text-muted">{duration(call.startedAt, call.endedAt)}</span>
          </div>
        </div>
        <OutcomeBadge outcome={call.outcome} status={call.status} />
      </div>

      {call.escalations.map((e) => (
        <div
          key={e.id}
          role="status"
          className={cn('mb-4 flex items-start gap-3 rounded-lg px-4 py-3 text-sm ring-1', e.severity === 'emergency' ? 'bg-danger-soft text-danger ring-danger/20' : 'bg-warn-soft text-warn ring-warn/20')}
        >
          <Siren className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-semibold">{e.severity === 'emergency' ? 'Emergency escalated to on-call' : 'Escalated to staff'}</p>
            <p className="opacity-90">{e.reason}</p>
          </div>
        </div>
      ))}

      {call.summary ? (
        <Card className="mb-6">
          <CardBody className="text-[15px]">{call.summary}</CardBody>
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card>
          <CardHeader>
            <CardTitle>Transcript</CardTitle>
            <span className="text-xs text-muted">{call.turns.length} turns</span>
          </CardHeader>
          <CardBody className="space-y-3">
            {call.turns.length ? (
              call.turns.map((t) => (
                <div key={t.id} className={cn('flex flex-col', t.speaker === 'agent' ? 'items-start' : 'items-end')}>
                  <div className={cn('max-w-[85%] rounded-2xl px-4 py-2.5 text-[14.5px] leading-relaxed', t.speaker === 'agent' ? 'rounded-tl-sm bg-sunken ring-1 ring-line' : 'rounded-tr-sm bg-accent text-white')}>{t.text}</div>
                  <span className="mt-1 px-1 text-[11px] text-faint">
                    {t.speaker === 'agent' ? 'Agent' : 'Caller'}
                    {t.latencyMs != null ? <span className="font-mono"> · {t.latencyMs} ms</span> : null}
                  </span>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-sm text-muted">No turns recorded yet.</p>
            )}
          </CardBody>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Tool calls</CardTitle>
              <span className="text-xs text-muted">{call.toolCalls.length}</span>
            </CardHeader>
            {call.toolCalls.length ? (
              <ol className="divide-y divide-line">
                {call.toolCalls.map((t) => (
                  <ToolRow key={t.id} tool={t} />
                ))}
              </ol>
            ) : (
              <CardBody className="text-sm text-muted">The agent didn’t use any tools.</CardBody>
            )}
          </Card>

          {call.promises.length ? (
            <Card>
              <CardHeader>
                <CardTitle>Promise to pay</CardTitle>
              </CardHeader>
              <CardBody className="space-y-2 text-sm">
                {call.promises.map((p) => (
                  <div key={p.id} className="flex items-center justify-between">
                    <span className="font-mono">{money(p.amountCents)}</span>
                    <span className="text-muted">by {day(p.promisedDate)}</span>
                  </div>
                ))}
              </CardBody>
            </Card>
          ) : null}
        </div>
      </div>
    </>
  );
}

function ToolRow({ tool }: { tool: ToolCall }) {
  const [open, setOpen] = useState(false);
  const Icon = tool.status === 'ok' ? Check : tool.status === 'blocked' ? Ban : TriangleAlert;
  return (
    <li>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-sunken/60">
        <Icon className={cn('size-4 shrink-0', tool.status === 'ok' ? 'text-ok' : tool.status === 'blocked' ? 'text-warn' : 'text-danger')} />
        <span className="flex-1 font-mono text-[13px]">{tool.toolName}</span>
        {tool.status !== 'ok' ? <Badge tone={tool.status === 'blocked' ? 'warn' : 'danger'}>{tool.status}</Badge> : null}
        <span className="font-mono text-xs text-faint">{tool.durationMs} ms</span>
      </button>
      {open ? (
        <div className="space-y-2 px-5 pb-4">
          {tool.idempotencyKey ? (
            <p className="text-xs text-muted">
              Idempotency key <code className="font-mono text-ink">{tool.idempotencyKey}</code>
            </p>
          ) : null}
          <Json label="Input" value={tool.argsJson} />
          <Json label="Result" value={tool.resultJson} />
        </div>
      ) : null}
    </li>
  );
}

function Json({ label, value }: { label: string; value: unknown }) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold text-muted">{label}</p>
      <pre className="max-h-56 overflow-auto rounded-md bg-sunken p-3 font-mono text-[12px] leading-relaxed ring-1 ring-line">{JSON.stringify(value, null, 2)}</pre>
    </div>
  );
}
