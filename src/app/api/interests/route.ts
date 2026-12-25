import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '../../../lib/supabaseAdmin';
import { addInterestRequest, getInterestRequests, type InterestRequest, type PreferredRoomType, type InterestStatus } from '../../../lib/interestData';
import { requireAdmin } from '../../../lib/requireAdmin';
import { scopeFor } from '../../../lib/adminPolicy';
import { createStoredInterest, listStoredInterests } from '../../../lib/recordStore';

// Reads reflect blob storage, which changes at runtime.
export const dynamic = 'force-dynamic';

const validStatuses: InterestStatus[] = ['new', 'acknowledged', 'contacted', 'closed'];
const validRoomTypes: PreferredRoomType[] = ['any', 'self-contained', 'shared'];

export async function GET(request: Request) {
  const url = new URL(request.url);
  const status = (url.searchParams.get('status') as InterestStatus) || undefined;

  const guard = await requireAdmin();
  if ('response' in guard) return guard.response;

  // A hostel admin only ever sees its own hostel, whatever the query string says.
  const hostelId = scopeFor(guard.session, url.searchParams.get('hostel_id') || undefined);

  if (status && !validStatuses.includes(status)) {
    return NextResponse.json({ error: 'Invalid status filter' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(await listStoredInterests({ hostel_id: hostelId, status }));
  }

  const query = supabase.from('interest_requests').select('*').order('created_at', { ascending: false });

  if (hostelId) query.eq('hostel_id', hostelId);
  if (status) query.eq('status', status);

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data ?? []);
}

export async function POST(request: Request) {
  const body = await request.json();
  const hostel_id = typeof body?.hostel_id === 'string' ? body.hostel_id.trim() : '';
  const hostel_name = typeof body?.hostel_name === 'string' ? body.hostel_name.trim() : '';
  const student_name = typeof body?.student_name === 'string' ? body.student_name.trim() : undefined;
  const student_contact = typeof body?.student_contact === 'string' ? body.student_contact.trim() : '';
  const preferred_room_type = (body?.preferred_room_type as PreferredRoomType) || 'any';
  const message = typeof body?.message === 'string' ? body.message.trim() : undefined;

  if (!hostel_id || !hostel_name || !student_contact || !preferred_room_type) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  if (!validRoomTypes.includes(preferred_room_type)) {
    return NextResponse.json({ error: 'Invalid room type' }, { status: 400 });
  }

  if (student_contact.length < 5) {
    return NextResponse.json({ error: 'Please enter a valid phone or WhatsApp contact.' }, { status: 400 });
  }

  const requestPayload = {
    hostel_id,
    hostel_name,
    student_name,
    student_contact,
    preferred_room_type,
    message,
  };

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const interest = await createStoredInterest(requestPayload);
    return NextResponse.json(interest, { status: 201 });
  }

  const { data, error } = await supabase.from('interest_requests').insert([{ ...requestPayload, status: 'new' }]).select().maybeSingle();
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
