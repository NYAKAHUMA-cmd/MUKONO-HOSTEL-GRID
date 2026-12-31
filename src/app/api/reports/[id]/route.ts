import { NextResponse } from 'next/server';
import { deleteStoredReport, setStoredReportResolved } from '../../../../lib/recordStore';
import { requireAdmin } from '../../../../lib/requireAdmin';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin();
  if ('response' in guard) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  if (typeof (body as { resolved?: unknown } | null)?.resolved !== 'boolean') {
    return NextResponse.json({ error: 'A resolved boolean is required.' }, { status: 400 });
  }

  const { id } = await params;
  const report = await setStoredReportResolved(id, (body as { resolved: boolean }).resolved);
  if (!report) {
    return NextResponse.json({ error: 'Report not found.' }, { status: 404 });
  }
  return NextResponse.json(report);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin();
  if ('response' in guard) return guard.response;

  const { id } = await params;
  const deleted = await deleteStoredReport(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Report not found.' }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
