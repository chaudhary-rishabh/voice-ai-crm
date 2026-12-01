import type { Metadata } from 'next';
import { ResidentsList } from '@/features/residents/components/residents-list';

export const metadata: Metadata = { title: 'Residents' };

export default function ResidentsPage() {
  return <ResidentsList />;
}
