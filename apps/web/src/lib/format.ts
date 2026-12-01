import { format, formatDistanceToNowStrict } from 'date-fns';

export const money = (cents: number | null | undefined) =>
  cents == null ? '—' : (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });

export const dateTime = (iso: string | null | undefined) => (iso ? format(new Date(iso), 'MMM d, h:mm a') : '—');

export const day = (iso: string | null | undefined) => (iso ? format(new Date(iso), 'MMM d, yyyy') : '—');

export const ago = (iso: string | null | undefined) => (iso ? `${formatDistanceToNowStrict(new Date(iso))} ago` : '—');

export const duration = (start: string, end: string | null) => {
  if (!end) return '—';
  const s = Math.max(0, Math.round((new Date(end).getTime() - new Date(start).getTime()) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export const phone = (e164: string | null | undefined) => {
  if (!e164) return '—';
  const m = e164.match(/^\+1(\d{3})(\d{3})(\d{4})$/);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : e164;
};

const ACRONYMS = new Set(['hvac']);

export const humanize = (s: string | null | undefined) => {
  if (!s) return '—';
  if (ACRONYMS.has(s)) return s.toUpperCase();
  return s.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
};
