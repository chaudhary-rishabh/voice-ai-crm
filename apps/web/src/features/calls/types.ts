export type CallListItem = {
  id: string;
  direction: 'inbound' | 'outbound';
  mode: 'browser' | 'phone' | 'text_eval' | 'text';
  fromNumber: string | null;
  toNumber: string | null;
  residentPmsId: number | null;
  status: string;
  outcome: string | null;
  summary: string | null;
  startedAt: string;
  endedAt: string | null;
  turns: number;
  escalated: boolean;
};

export type CallTurn = { id: number; speaker: 'caller' | 'agent'; text: string; latencyMs: number | null; createdAt: string };
export type ToolCall = {
  id: number;
  toolName: string;
  argsJson: unknown;
  resultJson: unknown;
  status: 'ok' | 'error' | 'blocked';
  durationMs: number;
  idempotencyKey: string | null;
  createdAt: string;
};
export type Escalation = { id: number; reason: string; severity: 'emergency' | 'high' | 'normal'; createdAt: string };
export type PromiseToPay = { id: number; amountCents: number; promisedDate: string; status: string };

export type CallDetail = Omit<CallListItem, 'turns' | 'escalated'> & {
  leadId: number | null;
  turns: CallTurn[];
  toolCalls: ToolCall[];
  escalations: Escalation[];
  promises: PromiseToPay[];
};
