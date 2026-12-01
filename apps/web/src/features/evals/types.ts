export type EvalRun = {
  id: number;
  versionLabel: string;
  model: string | null;
  passCount: number;
  total: number;
  p50LatencyMs: number | null;
  p95LatencyMs: number | null;
  createdAt: string;
};

export type TranscriptLine = { speaker: 'caller' | 'agent'; text: string; heardAs?: string; latencyMs?: number };

export type EvalResult = {
  id: number;
  runId: number;
  scenarioId: string;
  passed: boolean;
  failuresJson: string[];
  transcriptJson: { callId: string; title: string; lines: TranscriptLine[] };
};

export type EvalRunDetail = EvalRun & { results: EvalResult[] };
