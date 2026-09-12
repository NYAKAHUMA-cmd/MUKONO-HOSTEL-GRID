import { NextResponse } from 'next/server';
import { hostelData, type HostelData } from '../../../../lib/hostelData';
import { getSupabaseAdmin } from '../../../../lib/supabaseAdmin';
import { isFirebaseAdminConfigured } from '../../../../lib/firebaseAdmin';

const defaultSafety: HostelData['safety'] = {
  fence: false,
  cctv: false,
  guard: false,
  gate_curfew: false,
  curfew_time: 'No curfew',
};

function toHostelPayload(doc: { id: string; data: () => Record<string, unknown> }) {
  const data = doc.data() as Partial<HostelData>;
  return { id: doc.id, ...data } as HostelData & { id: string };
}

function normalizeSafety<T extends Partial<HostelData>>(hostel: T): T & { safety: HostelData['safety'] } {
  return {
    ...hostel,
    safety: { ...defaultSafety, ...(hostel.safety ?? {}) },
  } as T & { safety: HostelData['safety'] };
}

async function getHostel(id: string) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return hostelData.find((hostel) => hostel.id === id) ?? null;
  }

  const { data, error } = await supabase.from('hostels').select('*').eq('id', id).maybeSingle();
  if (error) {
    throw error;
  }

  return data ? normalizeSafety(data as Partial<HostelData>) : null;
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const hostel = await getHostel(id);

  if (!hostel) {
    return NextResponse.json({ error: 'Hostel not found' }, { status: 404 });
  }

  return NextResponse.json(hostel);
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase is not configured' }, { status: 500 });
  }

  const { data, error } = await supabase
    .from('hostels')
    .update({ ...body, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase is not configured' }, { status: 500 });
  }

  const { data, error } = await supabase
    .from('hostels')
    .upsert({ id, ...body, updated_at: new Date().toISOString() })
    .select()
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
