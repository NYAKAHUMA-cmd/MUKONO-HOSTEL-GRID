import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createSessionToken, verifySessionToken } from './sessionToken';

const SECRET = 'test-secret-value';

describe('sessionToken', () => {
  beforeEach(() => {
    process.env.ADMIN_SESSION_SECRET = SECRET;
  });

  afterEach(() => {
    delete process.env.ADMIN_SESSION_SECRET;
  });

  it('round-trips a super admin session', () => {
    const token = createSessionToken({ role: 'super_admin' });

    expect(token).toBeTruthy();
    expect(verifySessionToken(token)).toMatchObject({ role: 'super_admin' });
  });

  it('round-trips a hostel admin with its hostel id', () => {
    const token = createSessionToken({ role: 'hostel_admin', hostelId: 'h12' });

    expect(verifySessionToken(token)).toMatchObject({ role: 'hostel_admin', hostelId: 'h12' });
  });

  it('refuses a token with no signature', () => {
    const token = createSessionToken({ role: 'super_admin' }) as string;
    const [payload] = token.split('.');

    expect(verifySessionToken(payload)).toBeNull();
  });

  it('refuses a tampered payload', () => {
    const token = createSessionToken({ role: 'hostel_admin', hostelId: 'h1' }) as string;
    const [, signature] = token.split('.');
    const forged = Buffer.from(
      JSON.stringify({ role: 'super_admin', exp: Math.floor(Date.now() / 1000) + 60 }),
    ).toString('base64url');

    expect(verifySessionToken(`${forged}.${signature}`)).toBeNull();
  });

  it('refuses a tampered signature', () => {
    const token = createSessionToken({ role: 'super_admin' }) as string;
    const [payload, signature] = token.split('.');
    const flipped = signature.slice(0, -1) + (signature.endsWith('A') ? 'B' : 'A');

    expect(verifySessionToken(`${payload}.${flipped}`)).toBeNull();
  });

  it('refuses an expired token', () => {
    const token = createSessionToken({ role: 'super_admin' }, -1) as string;

    expect(verifySessionToken(token)).toBeNull();
  });

  it('accepts a token that has not yet expired', () => {
    const token = createSessionToken({ role: 'super_admin' }, 60) as string;

    expect(verifySessionToken(token)).not.toBeNull();
  });

  it('fails closed with no secret configured', () => {
    const token = createSessionToken({ role: 'super_admin' }) as string;
    delete process.env.ADMIN_SESSION_SECRET;

    expect(verifySessionToken(token)).toBeNull();
    expect(createSessionToken({ role: 'super_admin' })).toBeNull();
  });

  it('refuses a token signed with a different secret', () => {
    const token = createSessionToken({ role: 'super_admin' }) as string;
    process.env.ADMIN_SESSION_SECRET = 'a-different-secret';

    expect(verifySessionToken(token)).toBeNull();
  });

  it('refuses a hostel admin token with no hostel id', () => {
    const encoded = Buffer.from(
      JSON.stringify({ role: 'hostel_admin', exp: Math.floor(Date.now() / 1000) + 60 }),
    ).toString('base64url');
    const { createHmac } = require('node:crypto') as typeof import('node:crypto');
    const signature = createHmac('sha256', SECRET).update(encoded).digest('base64url');

    expect(verifySessionToken(`${encoded}.${signature}`)).toBeNull();
  });

  it('refuses an unknown role', () => {
    const encoded = Buffer.from(
      JSON.stringify({ role: 'student', hostelId: 'h1', exp: Math.floor(Date.now() / 1000) + 60 }),
    ).toString('base64url');
    const { createHmac } = require('node:crypto') as typeof import('node:crypto');
    const signature = createHmac('sha256', SECRET).update(encoded).digest('base64url');

    expect(verifySessionToken(`${encoded}.${signature}`)).toBeNull();
  });

  it('refuses empty input', () => {
    expect(verifySessionToken('')).toBeNull();
    expect(verifySessionToken(undefined)).toBeNull();
  });
});
