import type { AdminSession } from './sessionToken';

export interface Decision {
  ok: boolean;
  status: number;
  message?: string;
}

const ALLOW: Decision = { ok: true, status: 200 };

/**
 * Pure authorisation policy, separated from cookie reading so it can be tested directly.
 * A super admin may act on any hostel. A hostel admin may only act on its own, and only
 * when the session actually carries a hostel id.
 */
export function authorizeHostel(session: AdminSession | null, hostelId?: string): Decision {
  if (!session) return { ok: false, status: 401, message: 'Sign in required.' };

  if (session.role === 'super_admin') return ALLOW;

  if (!session.hostelId) {
    return { ok: false, status: 403, message: 'Session has no hostel scope.' };
  }

  if (hostelId && session.hostelId !== hostelId) {
    return { ok: false, status: 403, message: 'This hostel belongs to another admin.' };
  }

  return ALLOW;
}

export function authorizeSuperAdmin(session: AdminSession | null): Decision {
  if (!session) return { ok: false, status: 401, message: 'Sign in required.' };
  if (session.role !== 'super_admin') return { ok: false, status: 403, message: 'Super admin only.' };
  return ALLOW;
}

/** The hostel id a hostel admin is pinned to, or undefined for a super admin. */
export function scopeFor(session: AdminSession | null, requested?: string): string | undefined {
  if (!session) return requested;
  if (session.role === 'hostel_admin') return session.hostelId;
  return requested;
}
