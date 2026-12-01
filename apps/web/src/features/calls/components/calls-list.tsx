'use client';

import Link from 'next/link';
import { PageHeader } from '@/components/page-header';
import { EmptyState, ErrorState, LoadingRows } from '@/components/states';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useCalls } from '../hooks';
import { CallsTable } from './calls-table';

export function CallsList() {
  const calls = useCalls();
  return (
    <>
      <PageHeader title="Calls" description="Every call the agent took or placed, with the full transcript, the tools it used and what it decided." />
      <Card>
        {calls.isPending ? (
          <LoadingRows />
        ) : calls.isError ? (
          <ErrorState error={calls.error} onRetry={() => calls.refetch()} />
        ) : calls.data.length ? (
          <CallsTable calls={calls.data} />
        ) : (
          <EmptyState
            title="No calls yet"
            body="Start a browser call from Live agent, or run the evals. Each call is logged here."
            action={
              <Button asChild size="sm">
                <Link href="/voice">Open Live agent</Link>
              </Button>
            }
          />
        )}
      </Card>
    </>
  );
}
