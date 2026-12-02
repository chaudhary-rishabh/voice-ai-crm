import { pmsClient } from '../pms-client/pms-client.js';

export const residentsService = {
  async list() {
    const residents = await pmsClient.listResidents();
    const balances = await Promise.all(
      residents.map((r) => (r.status === 'current' ? pmsClient.getBalance(r.id).then((b) => b.balanceCents).catch(() => null) : Promise.resolve(0))),
    );
    return residents.map((r, i) => ({ ...r, balanceCents: balances[i] }));
  },
  updatePhone: (id: number, phone: string) => pmsClient.updateResidentPhone(id, phone),
  async get(id: number) {
    const [detail, balance] = await Promise.all([pmsClient.getResident(id), pmsClient.getBalance(id)]);
    return { ...detail, balance };
  },
};
