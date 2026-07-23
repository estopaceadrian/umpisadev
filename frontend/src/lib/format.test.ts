import { describe, expect, it } from 'vitest';
import { clampProgress, formatCreatedAt } from '@/lib/format';

describe('formatCreatedAt', () => {
  it('formats a valid ISO timestamp', () => {
    const result = formatCreatedAt('2026-07-23T14:40:00.000Z');
    expect(result).not.toBe('—');
    expect(result.length).toBeGreaterThan(0);
  });

  it('returns an em dash for invalid dates', () => {
    expect(formatCreatedAt('not-a-date')).toBe('—');
  });
});

describe('clampProgress', () => {
  it('clamps below 0 and above 1', () => {
    expect(clampProgress(-0.5)).toBe(0);
    expect(clampProgress(1.5)).toBe(1);
  });

  it('passes through values in range', () => {
    expect(clampProgress(0.42)).toBe(0.42);
  });

  it('treats NaN as 0', () => {
    expect(clampProgress(Number.NaN)).toBe(0);
  });
});
