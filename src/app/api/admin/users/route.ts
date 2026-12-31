import { NextResponse } from 'next/server';
import { createAdminUser, findAdminUser, listAdminUsers } from '../../../../lib/adminUsers';
import { getSupabaseAdmin } from '../../../../lib/supabaseAdmin';
import { listStoredHostels } from '../../../../lib/hostelStore';
import { requireSuperAdmin } from '../../../../lib/requireAdmin';
import type { AdminRole2 } from '../../../../lib/sessionToken';

export async function GET() {
  const guard = await requireSuperAdmin();
  if ('response' in guard) return guard.response;

  const users = await listAdminUsers();
  return NextResponse.json(users.map(({ username, role, hostelId }) => ({ id: username, username, role, hostelId })));
}

export async function POST(request: Request) {
  const guard = await requireSuperAdmin();
  if ('response' in guard) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const input = body as {
    username?: unknown;
    password?: unknown;
    role?: unknown;
    hostelId?: unknown;
  } | null;
  const username = typeof input?.username === 'string' ? input.username.trim().toLowerCase() : '';
  const password = typeof input?.password === 'string' ? input.password : '';
  const role = input?.role;
  const hostelId = typeof input?.hostelId === 'string' ? input.hostelId.trim() : undefined;

  if (!/^[a-z0-9][a-z0-9_-]{2,39}$/.test(username)) {
    return NextResponse.json({ error: 'Username must be 3–40 characters using letters, numbers, underscores, or hyphens.' }, { status: 400 });
  }
  if (password.length < 12) {
    return NextResponse.json({ error: 'Password must be at least 12 characters.' }, { status: 400 });
  }
  if (role !== 'hostel_admin' && role !== 'super_admin') {
    return NextResponse.json({ error: 'Invalid admin role.' }, { status: 400 });
  }
  if (role === 'hostel_admin' && !hostelId) {
    return NextResponse.json({ error: 'A hostel is required for a hostel admin.' }, { status: 400 });
  }

  if (hostelId) {
    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { data, error } = await supabase.from('hostels').select('id').eq('id', hostelId).maybeSingle();
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      if (!data) return NextResponse.json({ error: 'Hostel not found.' }, { status: 404 });
    } else if (!(await listStoredHostels(true)).some((hostel) => hostel.id === hostelId)) {
      return NextResponse.json({ error: 'Hostel not found.' }, { status: 404 });
    }
  }

  if (await findAdminUser(username)) {
    return NextResponse.json({ error: 'Username is already in use.' }, { status: 409 });
  }

  try {
    const user = await createAdminUser({
      username,
      password,
      role: role as AdminRole2,
      hostelId: role === 'hostel_admin' ? hostelId : undefined,
    });
    return NextResponse.json(
      { id: user.username, username: user.username, role: user.role, hostelId: user.hostelId ?? null },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unable to create admin account.' },
      { status: 500 },
    );
  }
}
