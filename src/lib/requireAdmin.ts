import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { verifySessionToken, type AdminSession } from './sessionToken';
import { authorizeHostel, authorizeSuperAdmin, type Decision } from './adminPolicy';

export const SESSION_COOKIE = 'mhg_admin_session';

export async function getSession(): Promise<AdminSession | null> {
  const jar = await cookies();
  return verifySessionToken(jar.get(SESSION_COOKIE)?.value);
}

export type Guard = { ok: true; session: AdminSession } | { ok: false; response: NextResponse };

function toGuard(decision: Decision, session: AdminSession | null): Guard {
  if (decision.ok && session) return { ok: true, session };
  return { ok: false, response: NextResponse.json({ message: decision.message }, { status: decision.status }) };
}

export async function requireAdmin(hostelId?: string): Promise<Guard> {
  const session = await getSession();
  return toGuard(authorizeHostel(session, hostelId), session);
}

export async function requireSuperAdmin(): Promise<Guard> {
  const session = await getSession();
  return toGuard(authorizeSuperAdmin(session), session);
}
