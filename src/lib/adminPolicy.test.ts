import { describe, expect, it } from 'vitest';
import { authorizeHostel, authorizeSuperAdmin, scopeFor } from './adminPolicy';
import type { AdminSession } from './sessionToken';

const exp = Math.floor(Date.now() / 1000) + 3600;
const superAdmin: AdminSession = { role: 'super_admin', exp };
const hostelAdminH1: AdminSession = { role: 'hostel_admin', hostelId: 'h1', exp };

describe('authorizeHostel', () => {
  it('rejects a missing session with 401', () => {
    expect(authorizeHostel(null, 'h1')).toMatchObject({ ok: false, status: 401 });
  });

  it('lets a super admin act on any hostel', () => {
    expect(authorizeHostel(superAdmin, 'h9').ok).toBe(true);
    expect(authorizeHostel(superAdmin).ok).toBe(true);
  });

  it("lets a hostel admin act on its own hostel", () => {
    expect(authorizeHostel(hostelAdminH1, 'h1').ok).toBe(true);
  });

  it('blocks a hostel admin from another hostel with 403', () => {
    expect(authorizeHostel(hostelAdminH1, 'h2')).toMatchObject({ ok: false, status: 403 });
  });

  it('blocks a hostel admin session that carries no hostel id', () => {
    const unscoped: AdminSession = { role: 'hostel_admin', exp };

    expect(authorizeHostel(unscoped, 'h1')).toMatchObject({ ok: false, status: 403 });
  });

  it('lets a hostel admin act when no hostel is named', () => {
    expect(authorizeHostel(hostelAdminH1).ok).toBe(true);
  });
});

describe('authorizeSuperAdmin', () => {
  it('rejects a missing session with 401', () => {
    expect(authorizeSuperAdmin(null)).toMatchObject({ ok: false, status: 401 });
  });

  it('rejects a hostel admin with 403', () => {
    expect(authorizeSuperAdmin(hostelAdminH1)).toMatchObject({ ok: false, status: 403 });
  });

  it('allows a super admin', () => {
    expect(authorizeSuperAdmin(superAdmin).ok).toBe(true);
  });
});

describe('scopeFor', () => {
  it('pins a hostel admin to its own id whatever was requested', () => {
    expect(scopeFor(hostelAdminH1, 'h7')).toBe('h1');
  });

  it('passes the request through for a super admin', () => {
    expect(scopeFor(superAdmin, 'h7')).toBe('h7');
  });

  it('passes the request through with no session', () => {
    expect(scopeFor(null, 'h7')).toBe('h7');
  });
});
