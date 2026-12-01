'use client';

import { Check, ChevronDown, X } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { EmptyState, ErrorState, LoadingRows } from '@/components/states';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { dateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useEvalRun, useEvalRuns } from '../hooks';
import type { EvalResult, EvalRun } from '../types';

const pct = (r: EvalRun) => (r.total ? Math.round((r.passCount / r.total) * 100) : 0);

export function EvalsView() {
  const runs = useEvalRuns();
  const [selected, setSelected] = useState<number | null>(null);
  const activeId = selected ?? runs.data?.[0]?.id ?? null;

  return (
    <>
      <PageHeader title="Evals" description="Scripted callers run against the real agent and PMS. Pass and fail are decided by checking the database, not by an LLM grader." />
      <Card className="mb-6">
        {runs.isPending ? (
          <LoadingRows rows={3} />
        ) : runs.isError ? (
          <ErrorState error={runs.error} onRetry={() => runs.refetch()} />
        ) : runs.data.length ? (
          <Table>
            <thead>
              <tr>
                <Th>Version</Th>
                <Th>Model</Th>
                <Th>Passed</Th>
                <Th className="text-right">p50</Th>
                <Th className="text-right">p95</Th>
                <Th className="text-right">Ran</Th>
              </tr>
            </thead>
            <tbody>
              {runs.data.map((r) => (
                <Tr key={r.id} onClick={() => setSelected(r.id)} className={cn('cursor-pointer', r.id === activeId && 'bg-accent-soft/60 hover:bg-accent-soft/60')} aria-selected={r.id === activeId}>
                  <Td className="font-medium">{r.versionLabel}</Td>
                  <Td className="font-mono text-[13px] text-muted">{r.model ?? '—'}</Td>
                  <Td>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[13px] tabular">
                        {r.passCount}/{r.total}
                      </span>
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-sunken ring-1 ring-line">
                        <div className={cn('h-full rounded-full', pct(r) === 100 ? 'bg-ok' : 'bg-accent')} style={{ width: `${pct(r)}%` }} />
                      </div>
                    </div>
                  </Td>
                  <Td className="text-right font-mono text-[13px]">{r.p50LatencyMs != null ? `${r.p50LatencyMs} ms` : '—'}</Td>
                  <Td className="text-right font-mono text-[13px]">{r.p95LatencyMs != null ? `${r.p95LatencyMs} ms` : '—'}</Td>
                  <Td className="text-right text-[13px] whitespace-nowrap text-muted">{dateTime(r.createdAt)}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <EmptyState
            title="No eval runs yet"
            body={
              <>
                Results appear here after you run the suite with an LLM key set:
                <code className="mt-2 block rounded-md bg-sunken px-3 py-2 font-mono text-[13px] text-ink ring-1 ring-line">pnpm --filter api evals --label baseline</code>
              </>
            }
          />
        )}
      </Card>
      {activeId != null ? <RunResults id={activeId} /> : null}
    </>
  );
}

function RunResults({ id }: { id: number }) {
  const run = useEvalRun(id);
  if (run.isPending) return <Card><LoadingRows rows={6} /></Card>;
  if (run.isError) return <Card><ErrorState error={run.error} onRetry={() => run.refetch()} /></Card>;
  const failed = run.data.results.filter((r) => !r.passed).length;
  return (
    <Card>
      <CardHeader>
        <CardTitle>{run.data.versionLabel}</CardTitle>
        <span className="text-xs text-muted">{failed ? `${failed} failing` : 'All passing'}</span>
      </CardHeader>
      <ul className="divide-y divide-line">
        {run.data.results.map((r) => (
          <ResultRow key={r.id} result={r} />
        ))}
      </ul>
    </Card>
  );
}

function ResultRow({ result }: { result: EvalResult }) {
  const [open, setOpen] = useState(false);
  return (
    <li>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-sunken/60">
        <span className={cn('grid size-5 shrink-0 place-items-center rounded-full', result.passed ? 'bg-ok-soft text-ok' : 'bg-danger-soft text-danger')}>
          {result.passed ? <Check className="size-3" /> : <X className="size-3" />}
        </span>
        <span className="w-48 shrink-0 font-mono text-[12.5px] text-muted">{result.scenarioId}</span>
        <span className="min-w-0 flex-1 truncate text-sm">{result.transcriptJson.title}</span>
        {!result.passed ? <Badge tone="danger">{result.failuresJson.length} failed</Badge> : null}
        <ChevronDown className={cn('size-4 text-faint transition-transform', open && 'rotate-180')} />
      </button>
      {open ? (
        <div className="space-y-3 px-5 pb-5">
          {result.failuresJson.length ? (
            <ul className="space-y-1 rounded-md bg-danger-soft px-4 py-3 text-sm text-danger">
              {result.failuresJson.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          ) : null}
          <div className="space-y-1.5 rounded-md bg-sunken p-4 text-sm ring-1 ring-line">
            {result.transcriptJson.lines.map((l, i) => (
              <p key={i}>
                <span className={cn('mr-2 text-xs font-semibold', l.speaker === 'agent' ? 'text-accent-ink' : 'text-muted')}>{l.speaker === 'agent' ? 'Agent' : 'Caller'}</span>
                {l.text}
                {l.heardAs ? <span className="ml-2 text-xs text-faint">heard as “{l.heardAs}”</span> : null}
              </p>
            ))}
          </div>
        </div>
      ) : null}
    </li>
  );
}
