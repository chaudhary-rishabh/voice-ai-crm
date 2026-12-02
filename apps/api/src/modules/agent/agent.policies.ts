import { addDays, canCallNow, isoDate } from '../../lib/time.js';

export { canCallNow };

const EMERGENCY_RULES: { reason: string; pattern: RegExp }[] = [
  { reason: 'gas smell', pattern: /\b(smell(s|ing)? (of |like )?gas|gas (smell|leak|odor|odour)|rotten eggs?)\b/i },
  { reason: 'carbon monoxide alarm', pattern: /\b(carbon monoxide|co (alarm|detector)|co2? alarm)\b/i },
  { reason: 'fire', pattern: /\b(fire|flames?|on fire)\b/i },
  { reason: 'smoke', pattern: /\bsmoke\b|\bsmoking (outlet|panel|wire)/i },
  { reason: 'sparks', pattern: /\bspark(s|ing)?\b/i },
  { reason: 'burning smell', pattern: /\b(burning smell|smell(s|ing)? (of |like )?burning|something('s| is) burning)\b/i },
  { reason: 'flooding', pattern: /\b(flood(ing|ed)?|water (is )?everywhere|water (is )?(pouring|gushing|spraying)|water all over (the |my )?(floor|kitchen|bathroom|place|apartment|unit)|(burst|broken|busted) (water )?pipe|pipe (has |just )?(burst|broke|busted)|ankle[- ]deep)\b/i },
  { reason: 'ceiling leak', pattern: /\b(ceiling (is )?(leaking|dripping|collapsing)|leak(ing)? (from|through) the ceiling|water (coming )?(through|from) the ceiling)\b/i },
  { reason: 'sewage backup', pattern: /\b(sewage|sewer (backup|backing up)|toilet (is )?overflowing)\b/i },
];

const NEGATIONS = /\b(no|not|don'?t|doesn'?t|isn'?t|never)\b[^.?!]{0,20}$/i;

export function detectEmergency(text: string): { emergency: boolean; reason: string | null } {
  for (const rule of EMERGENCY_RULES) {
    const m = rule.pattern.exec(text);
    if (!m) continue;
    const before = text.slice(0, m.index);
    if (NEGATIONS.test(before)) continue;
    return { emergency: true, reason: rule.reason };
  }
  return { emergency: false, reason: null };
}

export const SAFETY_MESSAGE =
  "This could be an emergency, so safety first. If you smell gas or see fire or smoke, leave the unit right away and call 911 once you're outside. If water is spreading, turn off the shutoff valve if it's safe to reach. I'm alerting our on-call team now.";

export const VOICEMAIL_MESSAGE =
  'Hi, this is the automated assistant from Oakwood Property Management with a message about your account. Please call us back at your convenience. Thank you.';

const VOICEMAIL_PATTERN = /\b(leave (a|your) message|after the (tone|beep)|voicemail|is not available|can'?t take your call|mailbox)\b/i;
export const detectVoicemail = (text: string) => VOICEMAIL_PATTERN.test(text);

const URGENT_PATTERN = /\b(leak(ing)?|no heat|heat(er)? (not|isn'?t) working|no (hot )?water|(ac|a\/c|air conditioning) (not|isn'?t) working|no ac|locked out|lockout|fridge|refrigerator|toilet (not|won'?t) flush|only toilet)\b/i;

export function classifyPriority(description: string, emergency: boolean): 'emergency' | 'urgent' | 'routine' {
  if (emergency) return 'emergency';
  return URGENT_PATTERN.test(description) ? 'urgent' : 'routine';
}

export const MAX_OUTBOUND_ATTEMPTS = 3;

export type EligibilityInput = {
  phoneE164: string;
  timezone: string;
  optedOut: boolean;
  attempts: number;
  liveBalanceCents: number;
  now?: Date;
};

export type Eligibility = { eligible: true } | { eligible: false; reason: 'opted_out' | 'max_attempts' | 'already_paid' | 'outside_calling_hours' };

export function outboundEligibility(i: EligibilityInput): Eligibility {
  if (i.optedOut) return { eligible: false, reason: 'opted_out' };
  if (i.attempts >= MAX_OUTBOUND_ATTEMPTS) return { eligible: false, reason: 'max_attempts' };
  if (i.liveBalanceCents <= 0) return { eligible: false, reason: 'already_paid' };
  if (!canCallNow(i.timezone, i.now ?? new Date())) return { eligible: false, reason: 'outside_calling_hours' };
  return { eligible: true };
}

export const PROMISE_MAX_DAYS = 14;

export function validatePromise(i: { amountCents: number; date: string; balanceCents: number; today?: Date }): { ok: true } | { ok: false; reason: string } {
  const today = i.today ?? new Date();
  if (!Number.isInteger(i.amountCents) || i.amountCents <= 0) return { ok: false, reason: 'amount must be positive' };
  if (i.amountCents > i.balanceCents) return { ok: false, reason: 'amount is more than the balance' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(i.date)) return { ok: false, reason: 'date must be YYYY-MM-DD' };
  if (i.date < isoDate(today)) return { ok: false, reason: 'date is in the past' };
  if (i.date > isoDate(addDays(today, PROMISE_MAX_DAYS))) return { ok: false, reason: `date is more than ${PROMISE_MAX_DAYS} days away` };
  return { ok: true };
}
