'use client';

import { Keyboard, Mic } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { ErrorState, LoadingRows } from '@/components/states';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card';
import { errorMessage } from '@/lib/axios';
import { cn } from '@/lib/utils';
import { useResidents } from '../../residents/hooks';
import type { VoiceSession } from '../api';
import { useVoiceStatus, useVoiceToken } from '../hooks';
import { CallerPicker, type Scenario } from './caller-picker';
import { TextChat } from './text-chat';
import { VoiceCall } from './voice-call';

export function VoiceConsole() {
  const residents = useResidents();
  const status = useVoiceStatus();
  const token = useVoiceToken();
  const [scenario, setScenario] = useState<Scenario>({ direction: 'inbound', residentId: null });
  const [mode, setMode] = useState<'voice' | 'text'>('voice');
  const [session, setSession] = useState<VoiceSession | null>(null);

  const resident = residents.data?.find((r) => r.id === scenario.residentId);
  const chatStart =
    scenario.direction === 'inbound' ? { direction: 'inbound' as const, callerPhone: resident?.phoneE164 ?? '+15125550100' } : { direction: 'outbound' as const, residentId: scenario.residentId };

  const call = () => token.mutate(scenario, { onSuccess: setSession });

  return (
    <>
      <PageHeader title="Live agent" description="Talk to the same agent your residents reach. Every call is logged under Calls with its transcript and tool calls." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Who’s on the line</CardTitle>
          </CardHeader>
          <CardBody>
            {residents.isPending ? (
              <LoadingRows rows={3} />
            ) : residents.isError ? (
              <ErrorState error={residents.error} onRetry={() => residents.refetch()} />
            ) : (
              <CallerPicker residents={residents.data} scenario={scenario} onChange={(s) => !session && setScenario(s)} />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex rounded-md bg-sunken p-0.5 ring-1 ring-line" role="tablist" aria-label="Call type">
              {(['voice', 'text'] as const).map((m) => (
                <button
                  key={m}
                  role="tab"
                  aria-selected={mode === m}
                  disabled={!!session}
                  onClick={() => setMode(m)}
                  className={cn('flex items-center gap-1.5 rounded px-3 py-1.5 text-sm font-semibold text-muted', mode === m && 'bg-surface text-ink shadow-sm')}
                >
                  {m === 'voice' ? <Mic className="size-3.5" /> : <Keyboard className="size-3.5" />}
                  {m === 'voice' ? 'Voice' : 'Text'}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardBody>
            {mode === 'text' ? (
              <TextChat key={`${scenario.direction}-${scenario.residentId}`} start={chatStart} />
            ) : session ? (
              <VoiceCall session={session} onEnded={() => setSession(null)} />
            ) : status.data && !status.data.voiceConfigured ? (
              <div className="py-6 text-center">
                <p className="font-semibold">Voice isn’t set up on this server</p>
                <p className="mx-auto mt-1 max-w-md text-sm text-muted">
                  Add <code className="font-mono text-ink">LIVEKIT_URL</code>, <code className="font-mono text-ink">LIVEKIT_API_KEY</code> and <code className="font-mono text-ink">LIVEKIT_API_SECRET</code> to the API and start the voice worker. The Text tab works with just an LLM key.
                </p>
                <Button variant="secondary" className="mt-4" onClick={() => setMode('text')}>
                  Use text instead
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center py-8 text-center">
                <span className="grid size-16 place-items-center rounded-full bg-accent-soft text-accent">
                  <Mic className="size-7" />
                </span>
                <p className="mt-4 max-w-sm text-sm text-muted">Your browser will ask for the microphone. Speak naturally and interrupt whenever you like.</p>
                <Button size="lg" className="mt-5" onClick={call} disabled={token.isPending || status.isPending}>
                  {token.isPending ? 'Connecting…' : scenario.direction === 'inbound' ? 'Call the agent' : 'Have the agent call me'}
                </Button>
                {token.isError ? <p className="mt-3 text-sm text-danger">{errorMessage(token.error)}</p> : null}
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </>
  );
}
