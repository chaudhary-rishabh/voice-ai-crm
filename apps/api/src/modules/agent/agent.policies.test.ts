import { describe, expect, it } from 'vitest';
import { canCallNow, classifyPriority, detectEmergency, detectVoicemail, outboundEligibility, validatePromise } from './agent.policies.js';

describe('detectEmergency', () => {
  it.each([
    ['I smell gas in the kitchen', 'gas smell'],
    ['there is smoke coming from the outlet', 'smoke'],
    ['the panel is sparking', 'sparks'],
    ['something is burning, I can smell it', 'burning smell'],
    ['water everywhere, the pipe burst', 'flooding'],
    ['a pipe burst under my sink and there is water all over the kitchen floor', 'flooding'],
    ['we have a burst pipe in the closet', 'flooding'],
    ['water is gushing out of the wall', 'flooding'],
    ['my ceiling is leaking right now', 'ceiling leak'],
    ['sewage is coming up the tub drain', 'sewage backup'],
    ['the carbon monoxide alarm keeps going off', 'carbon monoxide alarm'],
    ['there is a fire in the hallway', 'fire'],
  ])('flags "%s"', (text, reason) => {
    expect(detectEmergency(text)).toEqual({ emergency: true, reason });
  });

  it.each(['my washbasin is leaking under the sink', 'the dishwasher will not drain', 'there is no gas smell, the igniter just clicks', "I don't smell gas"])('does not flag "%s"', (text) => {
    expect(detectEmergency(text).emergency).toBe(false);
  });
});

describe('detectVoicemail', () => {
  it('spots voicemail greetings', () => {
    expect(detectVoicemail("You've reached Marcus, please leave a message after the tone")).toBe(true);
    expect(detectVoicemail('Hello, this is Marcus')).toBe(false);
  });
});

describe('classifyPriority', () => {
  it('uses emergency state first, then keywords', () => {
    expect(classifyPriority('anything', true)).toBe('emergency');
    expect(classifyPriority('washbasin is leaking', false)).toBe('urgent');
    expect(classifyPriority('light fixture flickers', false)).toBe('routine');
  });
});

describe('canCallNow', () => {
  it('allows 8:00 to 20:59 local time only', () => {
    expect(canCallNow('America/Chicago', new Date('2026-12-02T14:00:00Z'))).toBe(true);
    expect(canCallNow('America/Chicago', new Date('2026-12-02T13:59:00Z'))).toBe(false);
    expect(canCallNow('America/Chicago', new Date('2026-12-03T02:59:00Z'))).toBe(true);
    expect(canCallNow('America/Chicago', new Date('2026-12-03T03:00:00Z'))).toBe(false);
  });

  it('respects the resident timezone', () => {
    const t = new Date('2026-12-02T16:00:00Z');
    expect(canCallNow('America/Chicago', t)).toBe(true);
    expect(canCallNow('Pacific/Honolulu', t)).toBe(false);
    expect(canCallNow('Pacific/Honolulu', new Date('2026-12-02T18:00:00Z'))).toBe(true);
  });
});

describe('outboundEligibility', () => {
  const base = { phoneE164: '+15125550111', timezone: 'America/Chicago', optedOut: false, attempts: 0, liveBalanceCents: 10000, now: new Date('2026-12-02T16:00:00Z') };
  it('allows an eligible resident', () => expect(outboundEligibility(base)).toEqual({ eligible: true }));
  it('skips opted out', () => expect(outboundEligibility({ ...base, optedOut: true })).toEqual({ eligible: false, reason: 'opted_out' }));
  it('skips after 3 attempts', () => expect(outboundEligibility({ ...base, attempts: 3 })).toEqual({ eligible: false, reason: 'max_attempts' }));
  it('skips when the live balance is paid', () => expect(outboundEligibility({ ...base, liveBalanceCents: 0 })).toEqual({ eligible: false, reason: 'already_paid' }));
  it('skips outside calling hours', () => expect(outboundEligibility({ ...base, now: new Date('2026-12-02T05:00:00Z') })).toEqual({ eligible: false, reason: 'outside_calling_hours' }));
});

describe('validatePromise', () => {
  const today = new Date('2026-12-02T12:00:00Z');
  it('accepts an amount within balance and 14 days', () => expect(validatePromise({ amountCents: 5000, date: '2026-12-10', balanceCents: 10000, today })).toEqual({ ok: true }));
  it('rejects more than the balance', () => expect(validatePromise({ amountCents: 20000, date: '2026-12-10', balanceCents: 10000, today }).ok).toBe(false));
  it('rejects dates past 14 days', () => expect(validatePromise({ amountCents: 5000, date: '2026-12-17', balanceCents: 10000, today }).ok).toBe(false));
  it('rejects past dates', () => expect(validatePromise({ amountCents: 5000, date: '2026-12-01', balanceCents: 10000, today }).ok).toBe(false));
});
