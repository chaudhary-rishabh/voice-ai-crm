import type { Metadata } from 'next';
import { CallsList } from '@/features/calls/components/calls-list';

export const metadata: Metadata = { title: 'Calls' };

export default function CallsPage() {
  return <CallsList />;
}
