export function jaroWinkler(a: string, b: string): number {
  const s1 = a.toLowerCase().trim();
  const s2 = b.toLowerCase().trim();
  if (!s1.length || !s2.length) return 0;
  if (s1 === s2) return 1;
  const range = Math.max(0, Math.floor(Math.max(s1.length, s2.length) / 2) - 1);
  const m1 = new Array(s1.length).fill(false);
  const m2 = new Array(s2.length).fill(false);
  let matches = 0;
  for (let i = 0; i < s1.length; i++) {
    const lo = Math.max(0, i - range);
    const hi = Math.min(i + range + 1, s2.length);
    for (let j = lo; j < hi; j++) {
      if (m2[j] || s1[i] !== s2[j]) continue;
      m1[i] = m2[j] = true;
      matches++;
      break;
    }
  }
  if (!matches) return 0;
  let t = 0;
  let k = 0;
  for (let i = 0; i < s1.length; i++) {
    if (!m1[i]) continue;
    while (!m2[k]) k++;
    if (s1[i] !== s2[k]) t++;
    k++;
  }
  const jaro = (matches / s1.length + matches / s2.length + (matches - t / 2) / matches) / 3;
  let prefix = 0;
  while (prefix < 4 && s1[prefix] === s2[prefix]) prefix++;
  return jaro + prefix * 0.1 * (1 - jaro);
}

const NUMBER_WORDS: Record<string, string> = {
  zero: '0', oh: '0', one: '1', two: '2', three: '3', four: '4', for: '4', five: '5',
  six: '6', seven: '7', eight: '8', nine: '9', ten: '10',
};

const LETTER_WORDS: Record<string, string> = { a: 'A', ay: 'A', b: 'B', bee: 'B', be: 'B', c: 'C', see: 'C', sea: 'C', d: 'D', dee: 'D', e: 'E' };

export function normalizeUnit(input: string): string {
  let s = input.toLowerCase().trim();
  s = s.replace(/\b(as in|like)\s+\w+/g, '');
  s = s.replace(/\b(unit|apartment|apt|suite|ste|number|no)\b\.?/g, ' ');
  const tokens = s.split(/[\s,#.\-_/]+/).filter(Boolean);
  const out = tokens
    .map((t) => NUMBER_WORDS[t] ?? (LETTER_WORDS[t] && t.length <= 3 ? LETTER_WORDS[t] : t))
    .join('');
  return out.replace(/[^a-z0-9]/gi, '').toUpperCase();
}

export const namesMatch = (spoken: string, actual: string, threshold = 0.88) => jaroWinkler(spoken, actual) >= threshold;
