import { NextResponse } from 'next/server';
import { createStoredReport, listStoredReports } from '../../../lib/recordStore';
import { requireAdmin } from '../../../lib/requireAdmin';

// Reads reflect blob storage, which changes at runtime.
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const body = await request.json();
  const { hostelId, hostelName, reason, details } = body;

  if (!hostelId || !hostelName || !reason) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const report = await createStoredReport({ hostel_id: hostelId, hostel_name: hostelName, reason, details });
  return NextResponse.json(report, { status: 201 });
}

export async function GET() {
  const guard = await requireAdmin();
  if ('response' in guard) return guard.response;
  return NextResponse.json(await listStoredReports());
}
