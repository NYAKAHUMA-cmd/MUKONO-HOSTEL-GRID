import { NextResponse } from 'next/server';
import { hostelData, sortHostelsByBoost, type HostelData } from '../../../../lib/hostelData';
import { getSupabaseAdmin } from '../../../../lib/supabaseAdmin';

function toHostelPayload(doc: { id: string; data: () => Record<string, unknown> }) {
  const data = doc.data() as Partial<HostelData>;
  return { id: doc.id, ...data } as HostelData & { id: string };
}

async function listHostels(includeLapsed = true) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return hostelData
      .filter((hostel) => includeLapsed || hostel.subscription_status !== 'lapsed')
      .map((hostel) => ({ ...hostel }));
  }
  const { data, error } = await supabase.from('hostels').select('*');
  if (error) throw error;
  const hostels = (data ?? []) as any[];
  return includeLapsed ? sortHostelsByBoost(hostels) : sortHostelsByBoost(hostels.filter((hostel) => hostel.subscription_status !== 'lapsed'));
}

export async function GET() {
  const hostels = await listHostels(true);
  return NextResponse.json(hostels);
}
