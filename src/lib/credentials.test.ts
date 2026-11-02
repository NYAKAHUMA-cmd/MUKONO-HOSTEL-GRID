import { describe, expect, it } from 'vitest';
import { generatePassword, generateUsername } from './credentials';

describe('generateUsername', () => {
  it('slugifies a hostel name into a username', () => {
    expect(generateUsername('Alpha Hostel')).toBe('alphahostel_admin');
  });

  it('strips punctuation and collapses separators', () => {
    expect(generateUsername("St. Mary's — Block B")).toBe('stmarysblockb_admin');
  });

  it('falls back when the name has no usable characters', () => {
    expect(generateUsername('   ')).toBe('hostel_admin');
    expect(generateUsername('###')).toBe('hostel_admin');
  });

  it('is stable for the same input', () => {
    expect(generateUsername('Beta')).toBe(generateUsername('Beta'));
  });
});

describe('generatePassword', () => {
  it('always matches the expected prefix-plus-four-digits shape', () => {
    for (let i = 0; i < 50; i += 1) {
      expect(generatePassword()).toMatch(/^mhg\d{4}$/);
    }
  });

  it('stays inside the four-digit range', () => {
    for (let i = 0; i < 200; i += 1) {
      const digits = Number(generatePassword().slice(3));
      expect(digits).toBeGreaterThanOrEqual(1000);
      expect(digits).toBeLessThanOrEqual(9999);
    }
  });
});
