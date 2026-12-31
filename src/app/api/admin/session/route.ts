import { NextResponse } from 'next/server';
import { compare } from 'bcryptjs';
import { createSessionToken, SESSION_TTL_SECONDS } from '../../../../lib/sessionToken';
import { findAdminUser } from '../../../../lib/adminUsers';
import { getSession, SESSION_COOKIE } from '../../../../lib/requireAdmin';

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

  const { username, password, hostelId } = (body ?? {}) as {
    username?: unknown;
    password?: unknown;
    hostelId?: unknown;
  };

  if (typeof username !== 'string' || typeof password !== 'string') {
    return NextResponse.json({ message: 'Username and password are required.' }, { status: 400 });
  }

  const user = await findAdminUser(username);
  // Compare even when the user is unknown would leak timing; this is a demo list.
  if (!user || !(await compare(password, user.passwordHash))) {
    return NextResponse.json({ message: 'Invalid username or password.' }, { status: 401 });
  }

  const sessionHostelId = user.role === 'hostel_admin' ? user.hostelId ?? (typeof hostelId === 'string' ? hostelId : undefined) : undefined;
  if (user.role === 'hostel_admin' && !sessionHostelId) {
    return NextResponse.json({ message: 'hostelId is required for a hostel admin.' }, { status: 400 });
  }

  const role = user.role;

  const token = createSessionToken({
    role,
    hostelId: sessionHostelId,
  });

  if (!token) {
    return NextResponse.json({ message: 'ADMIN_SESSION_SECRET is not configured.' }, { status: 500 });
  }

  const response = NextResponse.json({ ok: true, role, hostelId: sessionHostelId ?? null });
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
