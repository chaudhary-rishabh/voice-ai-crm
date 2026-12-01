export type PmsResident = {
  id: number;
  firstName: string;
  lastName: string;
  phoneE164: string;
  email: string | null;
  status: 'current' | 'past';
  unitId: number;
  unitNumber: string;
  propertyId: number;
  propertyName: string;
  timezone: string;
};
export type ResidentDetail = PmsResident & {
  lease: { startDate: string; endDate: string; rentCents: number; dueDay: number; graceDays: number; lateFeeCents: number } | null;
};
export type Balance = { residentId: number; balanceCents: number; lastPaymentAt: string | null; asOf: string };
export type OverdueResident = PmsResident & { balanceCents: number; snapshotAt: string };
export type PmsUnit = { id: number; unitNumber: string; beds: number; baths: number; rentCents: number; status: 'occupied' | 'vacant'; propertyName: string; city: string };
export type WorkOrder = {
  id: number;
  unitId: number;
  residentId: number | null;
  category: string;
  priority: 'emergency' | 'urgent' | 'routine';
  description: string;
  permissionToEnter: boolean;
  status: 'open' | 'scheduled' | 'done';
  createdAt: string;
  unitNumber?: string;
  propertyName?: string;
  residentName?: string | null;
};
