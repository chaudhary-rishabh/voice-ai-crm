import type { Metadata } from 'next';
import { VoiceConsole } from '@/features/voice/components/voice-console';

export const metadata: Metadata = { title: 'Live agent' };

export default function VoicePage() {
  return <VoiceConsole />;
}
