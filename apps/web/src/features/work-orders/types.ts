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
