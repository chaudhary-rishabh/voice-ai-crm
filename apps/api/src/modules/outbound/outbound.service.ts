import { phoneConfigured } from '../../config/env.js';
import { AppError, badRequest, conflict } from '../../lib/errors.js';
import { logger } from '../../lib/logger.js';
import { canCallNow, localTime } from '../../lib/time.js';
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
          await dialOutbound({ jobId: job.id, residentId: job.residentPmsId, phone: job.phone!, purpose: 'rent' });
        } catch (err) {
          logger.error({ err, jobId: job.id }, 'Outbound dial failed');
          await outboundRepo.update(job.id, { status: 'failed' });
        }
      }
    }
    return { phoneDialing: phoneConfigured, jobs: await outboundRepo.list() };
  },

  async callNow(input: { residentId: number; purpose: 'rent' | 'callback'; allowOutsideHours: boolean }, now = new Date()) {
    if (!phoneConfigured) throw new AppError(503, 'PHONE_NOT_CONFIGURED', 'Phone calling is not set up yet.');
    const resident = await pmsClient.getResident(input.residentId);
    if (resident.status !== 'current') throw badRequest(`${resident.firstName} ${resident.lastName} has moved out.`);
    if ((await outboundRepo.optedOutPhones()).has(resident.phoneE164)) {
      throw new AppError(409, 'OPTED_OUT', `${resident.firstName} asked not to be called.`);
    }
    if (!input.allowOutsideHours && !canCallNow(resident.timezone, now)) {
      const { hour, minute } = localTime(resident.timezone, now);
      throw new AppError(409, 'OUTSIDE_CALLING_HOURS', `It's ${hour}:${String(minute).padStart(2, '0')} where ${resident.firstName} lives. Calls are allowed from 8 AM to 9 PM.`);
    }
    let jobId: number | null = null;
    if (input.purpose === 'rent') {
      const live = await pmsClient.getBalance(resident.id);
      if (live.balanceCents <= 0) throw conflict(`${resident.firstName} doesn't owe anything right now.`);
      const attempts = (await outboundRepo.attemptsByResident()).get(resident.id) ?? 0;
      const job = await outboundRepo.create({
        residentPmsId: resident.id,
        residentName: `${resident.firstName} ${resident.lastName}`,
        phone: resident.phoneE164,
        balanceCents: live.balanceCents,
        attempts: attempts + 1,
        status: 'dialing',
      });
      jobId = job.id;
    }
    try {
      const roomName = await dialOutbound({ residentId: resident.id, phone: resident.phoneE164, purpose: input.purpose, jobId });
      return { roomName, jobId, phone: resident.phoneE164 };
    } catch (err) {
      if (jobId) await outboundRepo.update(jobId, { status: 'failed' });
      throw err;
    }
  },
};
