'use client';

import { BarVisualizer, DisconnectButton, LiveKitRoom, RoomAudioRenderer, StartAudio, TrackToggle, useTranscriptions, useVoiceAssistant } from '@livekit/components-react';
import { Track } from 'livekit-client';
import { PhoneOff } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import type { VoiceSession } from '../api';

const STATE_LABEL: Record<string, string> = {
  disconnected: 'Disconnected',
  connecting: 'Connecting',
  initializing: 'Agent joining',
  'pre-connect-buffering': 'Agent joining',
  idle: 'Waiting',
  listening: 'Listening',
  thinking: 'Thinking',
  speaking: 'Speaking',
  failed: 'Agent failed to join',
};

export function VoiceCall({ session, onEnded }: { session: VoiceSession; onEnded: () => void }) {
  return (
    <LiveKitRoom serverUrl={session.serverUrl} token={session.token} connect audio video={false} onDisconnected={onEnded} className="flex flex-col">
      <RoomAudioRenderer />
      <StartAudio label="Click to enable audio" className="mx-auto mb-3 rounded-md bg-accent px-3 py-1.5 text-sm font-semibold text-white" />
      <AgentStage />
      <Transcript />
      <div className="mt-5 flex items-center justify-center gap-3">
        <TrackToggle source={Track.Source.Microphone} className="inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold ring-1 ring-line-strong hover:bg-sunken [&_svg]:size-4">
          Mic
        </TrackToggle>
        <DisconnectButton className="inline-flex h-11 items-center gap-2 rounded-full bg-danger px-5 text-sm font-semibold text-white hover:bg-danger/90">
          <PhoneOff className="size-4" />
          Hang up
        </DisconnectButton>
      </div>
    </LiveKitRoom>
  );
}

function AgentStage() {
  const { state, audioTrack } = useVoiceAssistant();
  return (
    <div className="flex flex-col items-center">
      <BarVisualizer state={state} track={audioTrack} barCount={7} options={{ minHeight: 14 }} />
      <p className={cn('mt-3 text-sm font-semibold', state === 'speaking' ? 'text-accent-ink' : 'text-muted')}>{STATE_LABEL[state] ?? state}</p>
    </div>
  );
}

function Transcript() {
  const lines = useTranscriptions();
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => end.current?.scrollIntoView({ block: 'nearest' }), [lines.length]);
  if (!lines.length) return <p className="mt-6 text-center text-sm text-faint">Say hello. The transcript appears here as you talk.</p>;
  return (
    <div className="mt-6 max-h-72 space-y-2 overflow-y-auto rounded-lg bg-sunken p-4 ring-1 ring-line">
      {lines.map((l) => {
        const agent = l.participantInfo.identity.startsWith('agent');
        return (
          <p key={l.streamInfo.id} className="text-sm">
            <span className={cn('mr-2 text-xs font-semibold', agent ? 'text-accent-ink' : 'text-muted')}>{agent ? 'Agent' : 'You'}</span>
            {l.text}
          </p>
        );
      })}
      <div ref={end} />
    </div>
  );
}
