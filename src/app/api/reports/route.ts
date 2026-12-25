import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '../../../lib/supabaseAdmin';
import { createStoredReport, listStoredReports } from '../../../lib/recordStore';

// Reads reflect blob storage, which changes at runtime.
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const body = await request.json();
  const { hostelId, hostelName, reason, details } = body;

  if (!hostelId || !hostelName || !reason) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  if (getSupabaseAdmin()) {
    const { createStoredReport: create } = await import('../../../lib/recordStore');
    const report = await create({ hostel_id: hostelId, hostel_name: hostelName, reason, details });
    return NextResponse.json(report, { status: 201 });
  }

  const report = await createStoredReport({ hostel_id: hostelId, hostel_name: hostelName, reason, details });
  return NextResponse.json(report, { status: 201 });
}

export async function GET() {
  return NextResponse.json(await listStoredReports());
}
