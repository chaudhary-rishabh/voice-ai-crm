export const LEAD_STATUSES = ['new', 'contacted', 'showing', 'closed'] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export type Lead = {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  interest: string | null;
  unitIdInterest: number | null;
  status: LeadStatus;
  source: 'call' | 'manual';
  notes: string | null;
  createdAt: string;
};
