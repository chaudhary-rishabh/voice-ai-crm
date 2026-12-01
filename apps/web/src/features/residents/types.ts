export type Resident = {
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
  balanceCents: number | null;
};
