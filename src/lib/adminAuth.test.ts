import { beforeEach, describe, expect, it } from 'vitest';
import {
  ADMIN_AUTH_KEY,
  getAdminAuth,
  isAdminAuthenticated,
  signInAdmin,
  signOutAdmin,
} from './adminAuth';

describe('adminAuth', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('signs an admin in and reads the session back', () => {
    signInAdmin('hostel_admin', 'h4');

    expect(getAdminAuth()).toEqual({ role: 'hostel_admin', hostelId: 'h4' });
    expect(isAdminAuthenticated()).toBe(true);
  });

  it('keeps a hostel admin scoped to their hostel id', () => {
    signInAdmin('hostel_admin', 'h7');

    expect(getAdminAuth()?.hostelId).toBe('h7');
  });

  it('supports a super admin without a hostel id', () => {
    signInAdmin('super_admin');

    expect(getAdminAuth()).toEqual({ role: 'super_admin' });
  });

  it('clears the session on sign out', () => {
    signInAdmin('super_admin');

    signOutAdmin();

    expect(getAdminAuth()).toBeNull();
    expect(isAdminAuthenticated()).toBe(false);
  });

  it('reports no session when nothing is stored', () => {
    expect(getAdminAuth()).toBeNull();
  });

  it('recovers from malformed stored JSON', () => {
    window.localStorage.setItem(ADMIN_AUTH_KEY, '{not json');

    expect(getAdminAuth()).toBeNull();
  });

  it('rejects a stored role it does not recognise', () => {
    window.localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify({ role: 'student' }));

    expect(getAdminAuth()).toBeNull();
  });
});
