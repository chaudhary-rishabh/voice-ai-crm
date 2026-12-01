import type { Metadata } from 'next';
import { OutboundPanel } from '@/features/outbound/components/outbound-panel';

export const metadata: Metadata = { title: 'Rent calls' };

export default function OutboundPage() {
  return <OutboundPanel />;
}
