export type OutboundJob = {
  id: number;
  residentPmsId: number;
  residentName: string | null;
  phone: string | null;
  reason: 'rent_reminder';
  status: 'queued' | 'dialing' | 'done' | 'skipped' | 'failed';
  skipReason: string | null;
  attempts: number;
  balanceCents: number | null;
  scheduledAt: string;
  callId: string | null;
};
