import { NextResponse } from 'next/server';
import { createSessionToken, SESSION_TTL_SECONDS, type AdminRole2 } from '../../../../lib/sessionToken';
import { getSession, SESSION_COOKIE } from '../../../../lib/requireAdmin';

function isRole(value: unknown): value is AdminRole2 {
  return value === 'hostel_admin' || value === 'super_admin';
}

/**
 * Issues a signed session cookie.
 * Credentials are still demo-level (the login screen picks a role), but the session
 * itself is signed server-side and cannot be forged from the browser.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: 'Invalid JSON body.' }, { status: 400 });
  }

  const { role, hostelId } = (body ?? {}) as { role?: unknown; hostelId?: unknown };

  if (!isRole(role)) {
    return NextResponse.json({ message: 'role must be hostel_admin or super_admin.' }, { status: 400 });
  }
  if (role === 'hostel_admin' && typeof hostelId !== 'string') {
    return NextResponse.json({ message: 'hostelId is required for a hostel admin.' }, { status: 400 });
  }

  const token = createSessionToken({
    role,
    hostelId: typeof hostelId === 'string' ? hostelId : undefined,
  });

  if (!token) {
    return NextResponse.json({ message: 'ADMIN_SESSION_SECRET is not configured.' }, { status: 500 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });

  return response;
}

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, role: session.role, hostelId: session.hostelId ?? null });
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set({ name: SESSION_COOKIE, value: '', path: '/', maxAge: 0 });
  return response;
}
