export function localTime(timezone: string, now: Date) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: timezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  return { hour, minute };
}

export const CALL_WINDOW = { startHour: 8, endHour: 21 };

export function canCallNow(timezone: string, now: Date = new Date()): boolean {
  const { hour } = localTime(timezone, now);
  return hour >= CALL_WINDOW.startHour && hour < CALL_WINDOW.endHour;
}

export const addDays = (d: Date, days: number) => new Date(d.getTime() + days * 86_400_000);
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);
