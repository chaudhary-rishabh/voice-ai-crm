import { describe, expect, it } from 'vitest';
import { jaroWinkler, namesMatch, normalizeUnit } from './fuzzy.js';

describe('normalizeUnit', () => {
  it.each([
    ['4B', '4B'],
    ['#4b', '4B'],
    ['4b', '4B'],
    ['unit 4-B', '4B'],
    ['four b', '4B'],
    ['apt. 4 b as in boy', '4B'],
    ['Apartment one A', '1A'],
    ['#101', '101'],
    ['two oh one', '201'],
  ])('%s -> %s', (input, expected) => expect(normalizeUnit(input)).toBe(expected));
});

describe('name matching', () => {
  it('accepts small typos and ASR slips', () => {
    expect(namesMatch('Delgardo', 'Delgado')).toBe(true);
    expect(namesMatch('maria', 'Maria')).toBe(true);
    expect(namesMatch('Natarajan', 'Nataraajan')).toBe(true);
  });
  it('rejects different names', () => {
    expect(namesMatch('John', 'Maria')).toBe(false);
    expect(namesMatch('Smith', 'Delgado')).toBe(false);
    expect(namesMatch('Sam', 'Dan')).toBe(false);
  });
  it('jaroWinkler bounds', () => {
    expect(jaroWinkler('abc', 'abc')).toBe(1);
    expect(jaroWinkler('', 'abc')).toBe(0);
  });
});
