import { NextResponse } from 'next/server';
import { addReport } from '../../../lib/reportData';

export async function POST(request: Request) {
  const body = await request.json();
  const { hostelId, hostelName, reason, details } = body;

  if (!hostelId || !hostelName || !reason) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const report = addReport({
    hostelId,
    hostelName,
    reason,
    details,
  });

  return NextResponse.json(report, { status: 201 });
}
