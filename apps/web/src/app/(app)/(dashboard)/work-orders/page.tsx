import type { Metadata } from 'next';
import { WorkOrdersList } from '@/features/work-orders/components/work-orders-list';

export const metadata: Metadata = { title: 'Work orders' };

export default function WorkOrdersPage() {
  return <WorkOrdersList />;
}
