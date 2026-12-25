import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../../lib/requireAdmin';
import { setStoredInterestStatus } from '../../../../lib/recordStore';
import { getSupabaseAdmin } from '../../../../lib/supabaseAdmin';
import { type InterestStatus } from '../../../../lib/interestData';

const validStatuses: InterestStatus[] = ['new', 'acknowledged', 'contacted', 'closed'];

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const guard = await requireAdmin();
  if ('response' in guard) return guard.response;
  const body = await request.json();
  const status = typeof body?.status === 'string' ? (body.status as InterestStatus) : undefined;

  if (!status || !validStatuses.includes(status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const updated = await setStoredInterestStatus(id, status);
    if (!updated) {
      return NextResponse.json({ error: 'Interest request not found' }, { status: 404 });
    }
    return NextResponse.json(updated);
  }

  const { data, error } = await supabase
    .from('interest_requests')
    .update({ status })
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: 'Interest request not found' }, { status: 404 });
  }

  return NextResponse.json(data);
}
