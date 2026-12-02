import type { PmsClientOptions } from '../pms-client/pms-client.js';

export type CallDirection = 'inbound' | 'outbound';
export type CallMode = 'browser' | 'phone' | 'text_eval' | 'text';
export type CallPurpose = 'rent' | 'callback';

export type CandidateResident = {
  id: number;
  firstName: string;
  lastName: string;
  unitNumber: string;
  status: 'current' | 'past';
  timezone: string;
};

export type SessionState = {
  callId: string;
  direction: CallDirection;
  purpose: CallPurpose;
  mode: CallMode;
  callerPhone: string | null;
  targetResidentId: number | null;
  candidateResidents: CandidateResident[];
  callerLookedUp: boolean;
  residentId: number | null;
  residentName: string | null;
  residentUnit: string | null;
  unitId: number | null;
  identityVerified: boolean;
  phoneOnFile: boolean;
  verificationAttempts: number;
  emergency: boolean;
  emergencyReason: string | null;
  unitConfirmed: boolean;
  workOrderId: number | null;
  workOrderPending: boolean;
  balanceCents: number | null;
  promiseRecorded: boolean;
  leadId: number | null;
  escalated: boolean;
  voicemail: boolean;
  ended: boolean;
  pms: PmsClientOptions;
};

export function createSessionState(init: {
  callId: string;
  direction: CallDirection;
  purpose?: CallPurpose;
  mode: CallMode;
  callerPhone?: string | null;
  targetResidentId?: number | null;
  pms?: PmsClientOptions;
}): SessionState {
  return {
    callId: init.callId,
    direction: init.direction,
    purpose: init.purpose ?? 'rent',
    mode: init.mode,
    callerPhone: init.callerPhone ?? null,
    targetResidentId: init.targetResidentId ?? null,
    candidateResidents: [],
    callerLookedUp: false,
    residentId: null,
    residentName: null,
    residentUnit: null,
    unitId: null,
    identityVerified: false,
    phoneOnFile: false,
    verificationAttempts: 0,
    emergency: false,
    emergencyReason: null,
    unitConfirmed: false,
    workOrderId: null,
    workOrderPending: false,
    balanceCents: null,
    promiseRecorded: false,
    leadId: null,
    escalated: false,
    voicemail: false,
    ended: false,
    pms: init.pms ?? {},
  };
}

export function publicState(s: SessionState) {
  const { pms: _pms, candidateResidents, ...rest } = s;
  return { ...rest, candidateCount: candidateResidents.length };
}
