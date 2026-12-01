import { notFound } from '../../lib/errors.js';
import { pmsRepo } from './pms-sim.repo.js';

const NIGHTLY_SNAPSHOT_LAG_MS = 6 * 3600 * 1000;

export const pmsService = {
  async residentDetail(id: number) {
    const r = await pmsRepo.getResident(id);
    if (!r) throw notFound('Resident not found');
    const lease = await pmsRepo.lease(id);
    return { ...r, lease: lease ? { startDate: lease.startDate, endDate: lease.endDate, rentCents: lease.rentCents, dueDay: lease.dueDay, graceDays: lease.graceDays, lateFeeCents: lease.lateFeeCents } : null };
  },

  async balance(id: number) {
    if (!(await pmsRepo.getResident(id))) throw notFound('Resident not found');
    const ledger = await pmsRepo.ledger(id);
    const balanceCents = await pmsRepo.balance(id);
    const lastPayment = [...ledger].reverse().find((e) => e.type === 'payment');
    return { residentId: id, balanceCents, lastPaymentAt: lastPayment?.postedAt ?? null, asOf: new Date().toISOString() };
  },

  async overdue() {
    const asOf = new Date(Date.now() - NIGHTLY_SNAPSHOT_LAG_MS);
    const all = (await pmsRepo.listResidents()).filter((r) => r.status === 'current');
    const out = [];
    for (const r of all) {
      const bal = await pmsRepo.balance(r.id, asOf);
      if (bal <= 0) continue;
      const lease = await pmsRepo.lease(r.id);
      const ledger = await pmsRepo.ledger(r.id);
      const oldestCharge = ledger.find((e) => e.type === 'charge' && e.postedAt <= asOf);
      const grace = (lease?.graceDays ?? 5) * 86_400_000;
      if (oldestCharge && Date.now() - oldestCharge.postedAt.getTime() > grace) {
        out.push({ ...r, balanceCents: bal, snapshotAt: asOf.toISOString() });
      }
    }
    return out;
  },
};
