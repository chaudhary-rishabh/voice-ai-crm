import { phoneConfigured } from '../../config/env.js';
import { logger } from '../../lib/logger.js';
import { outboundEligibility } from '../agent/agent.policies.js';
import { pmsClient } from '../pms-client/pms-client.js';
import { dialOutbound } from '../voice/voice.service.js';
import { outboundRepo } from './outbound.repo.js';

export const outboundService = {
  async run(now = new Date()) {
    const overdue = await pmsClient.listOverdue();
    const optedOut = await outboundRepo.optedOutPhones();
    const attempts = await outboundRepo.attemptsByResident();
    const recent = await outboundRepo.latestJobByResident();
    const jobs = [];
    for (const r of overdue) {
      const live = await pmsClient.getBalance(r.id);
      const decision = outboundEligibility({
        phoneE164: r.phoneE164,
        timezone: r.timezone,
        optedOut: optedOut.has(r.phoneE164),
        attempts: attempts.get(r.id) ?? 0,
        liveBalanceCents: live.balanceCents,
        now,
      });
      const base = { residentPmsId: r.id, residentName: `${r.firstName} ${r.lastName}`, phone: r.phoneE164, balanceCents: live.balanceCents, attempts: attempts.get(r.id) ?? 0 };
      const existing = recent.get(r.id);
      if (existing) {
        if (existing.status === 'queued' && decision.eligible) {
          jobs.push(existing);
          continue;
        }
        if (existing.status === 'queued' && !decision.eligible) {
          await outboundRepo.update(existing.id, { status: 'skipped', skipReason: decision.reason, balanceCents: live.balanceCents });
          continue;
        }
        if (existing.status === 'skipped' && !decision.eligible && existing.skipReason === decision.reason) continue;
        if (existing.status === 'dialing' || existing.status === 'done') continue;
      }
      const job = await outboundRepo.create(decision.eligible ? { ...base, status: 'queued' } : { ...base, status: 'skipped', skipReason: decision.reason });
      jobs.push(job);
    }
    if (phoneConfigured) {
      for (const job of jobs.filter((j) => j.status === 'queued')) {
        try {
          await outboundRepo.update(job.id, { status: 'dialing', attempts: job.attempts + 1 });
          await dialOutbound({ jobId: job.id, residentId: job.residentPmsId, phone: job.phone! });
        } catch (err) {
          logger.error({ err, jobId: job.id }, 'Outbound dial failed');
          await outboundRepo.update(job.id, { status: 'failed' });
        }
      }
    }
    return { phoneDialing: phoneConfigured, jobs: await outboundRepo.list() };
  },
};
