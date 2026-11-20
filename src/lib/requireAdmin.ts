import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { verifySessionToken, type AdminSession } from './sessionToken';

export const SESSION_COOKIE = 'mhg_admin_session';

export async function getSession(): Promise<AdminSession | null> {
  const jar = await cookies();
  return verifySessionToken(jar.get(SESSION_COOKIE)?.value);
}

export type Guard =
  | { ok: true; session: AdminSession }
  | { ok: false; response: NextResponse };

function deny(message: string, status: number): Guard {
  return { ok: false, response: NextResponse.json({ message }, { status }) };
}

/**
 * Requires any signed-in admin. When `hostelId` is given, a hostel admin may only
 * proceed for their own hostel; a super admin may proceed for any.
 */
export async function requireAdmin(hostelId?: string): Promise<Guard> {
  const session = await getSession();
  if (!session) return deny('Sign in required.', 401);

  if (session.role === 'super_admin') return { ok: true, session };

  if (hostelId && session.hostelId && session.hostelId !== hostelId) {
    return deny('This hostel belongs to another admin.', 403);
  }

  return { ok: true, session };
}

export async function requireSuperAdmin(): Promise<Guard> {
  const session = await getSession();
  if (!session) return deny('Sign in required.', 401);
  if (session.role !== 'super_admin') return deny('Super admin only.', 403);
  return { ok: true, session };
}
