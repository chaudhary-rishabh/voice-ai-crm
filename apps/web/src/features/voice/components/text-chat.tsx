'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Send, Siren } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { errorMessage } from '@/lib/axios';
import { humanize } from '@/lib/format';
import { cn } from '@/lib/utils';
import { agentChatApi, type AgentState, type ChatEnd, type ChatStart, type ChatTool } from '../api';

type Line = { who: 'agent' | 'caller'; text: string; tools?: ChatTool[]; latencyMs?: number };

export function TextChat({ start }: { start: ChatStart }) {
  const qc = useQueryClient();
  const [callId, setCallId] = useState<string | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [state, setState] = useState<AgentState | null>(null);
  const [ended, setEnded] = useState<ChatEnd | null>(null);
  const [draft, setDraft] = useState('');
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => bottom.current?.scrollIntoView({ block: 'nearest' }), [lines.length]);

  const finish = (result: ChatEnd) => {
    setEnded(result);
    qc.invalidateQueries({ queryKey: ['calls'] });
    qc.invalidateQueries({ queryKey: ['dashboard'] });
  };

  const begin = useMutation({
    mutationFn: () => agentChatApi.start(start),
    onSuccess: (r) => {
      setCallId(r.callId);
      setState(r.state);
      setEnded(null);
      setLines([{ who: 'agent', text: r.reply }]);
    },
  });

  const say = useMutation({
    mutationFn: (text: string) => agentChatApi.say(callId!, text),
    onMutate: (text) => setLines((l) => [...l, { who: 'caller', text }]),
    onSuccess: async (r) => {
      setState(r.state);
      setLines((l) => [...l, { who: 'agent', text: r.reply, tools: r.tools, latencyMs: r.latencyMs }]);
      if (r.ended) finish(await agentChatApi.end(r.callId).catch(() => ({ callId: r.callId, ended: true as const, outcome: 'completed', summary: '' })));
    },
  });

  const hangUp = useMutation({ mutationFn: () => agentChatApi.end(callId!), onSuccess: finish });

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || say.isPending) return;
    setDraft('');
    say.mutate(text);
  };

  const error = begin.error ?? say.error ?? hangUp.error;

  if (!callId) {
    return (
      <div className="flex flex-col items-center py-6 text-center">
        <p className="max-w-sm text-sm text-muted">Same agent, same tools and rules as the voice call. You type what the caller says.</p>
        <Button className="mt-4" onClick={() => begin.mutate()} disabled={begin.isPending}>
          {begin.isPending ? 'Connecting…' : 'Start text call'}
        </Button>
        {error ? <p className="mt-3 text-sm text-danger">{errorMessage(error)}</p> : null}
      </div>
    );
  }

  return (
    <div>
      {state ? <StateChips state={state} /> : null}
      <div className="mt-4 max-h-[440px] space-y-3 overflow-y-auto rounded-lg bg-sunken/60 p-4 ring-1 ring-line">
        {lines.map((l, i) => (
          <div key={i} className={cn('flex flex-col', l.who === 'agent' ? 'items-start' : 'items-end')}>
            <div className={cn('max-w-[85%] rounded-2xl px-4 py-2.5 text-[14.5px] leading-relaxed', l.who === 'agent' ? 'rounded-tl-sm bg-surface ring-1 ring-line' : 'rounded-tr-sm bg-accent text-white')}>{l.text}</div>
            {l.tools?.length || l.latencyMs ? (
              <div className="mt-1 flex flex-wrap items-center gap-1.5 px-1">
                {l.tools?.map((t, j) => (
                  <span key={j} className={cn('rounded font-mono text-[11px]', t.status === 'ok' ? 'text-ok' : t.status === 'blocked' ? 'text-warn' : 'text-danger')}>
                    {t.name}
                  </span>
                ))}
                {l.latencyMs ? <span className="font-mono text-[11px] text-faint">{l.latencyMs} ms</span> : null}
              </div>
            ) : null}
          </div>
        ))}
        {say.isPending ? <div className="h-9 w-16 animate-pulse rounded-2xl bg-surface ring-1 ring-line" aria-label="Agent is typing" /> : null}
        <div ref={bottom} />
      </div>
      {ended ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-surface px-4 py-3 ring-1 ring-line">
          <p className="text-sm">
            <span className="font-semibold">{humanize(ended.outcome)}.</span> <span className="text-muted">{ended.summary}</span>
          </p>
          <div className="flex gap-2">
            <Button asChild variant="secondary" size="sm">
              <Link href={`/calls/${ended.callId}`}>Open call log</Link>
            </Button>
            <Button size="sm" onClick={() => begin.mutate()}>
              New call
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={send} className="mt-4 flex gap-2">
          <Input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Type what the caller says…" aria-label="Caller message" autoFocus />
          <Button type="submit" size="icon" aria-label="Send" disabled={say.isPending || !draft.trim()}>
            <Send />
          </Button>
          <Button type="button" variant="secondary" onClick={() => hangUp.mutate()} disabled={hangUp.isPending}>
            Hang up
          </Button>
        </form>
      )}
      {error ? <p className="mt-2 text-sm text-danger">{errorMessage(error)}</p> : null}
    </div>
  );
}

function StateChips({ state }: { state: AgentState }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {state.emergency ? (
        <Badge tone="danger">
          <Siren className="size-3" />
          {humanize(state.emergencyReason)}
        </Badge>
      ) : null}
      <Badge tone={state.identityVerified ? 'ok' : 'neutral'}>{state.identityVerified ? `Verified: ${state.residentName}, ${state.residentUnit}` : 'Not verified'}</Badge>
      {state.workOrderId ? <Badge tone="ok">Work order #{state.workOrderId}</Badge> : null}
      {state.workOrderPending ? <Badge tone="warn">Work order pending</Badge> : null}
      {state.promiseRecorded ? <Badge tone="ok">Promise recorded</Badge> : null}
      {state.leadId ? <Badge tone="ok">Lead #{state.leadId}</Badge> : null}
      {state.escalated ? <Badge tone="danger">Escalated</Badge> : null}
    </div>
  );
}
