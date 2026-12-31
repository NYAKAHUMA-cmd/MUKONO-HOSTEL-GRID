import { NextResponse } from 'next/server';
import { isBlobStoreConfigured } from '../../../../lib/dataStore';
import { requireSuperAdmin } from '../../../../lib/requireAdmin';

export async function GET() {
  const guard = await requireSuperAdmin();
  if ('response' in guard) return guard.response;

  const supabaseConfigured = Boolean(
    process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
  const blobConfigured = isBlobStoreConfigured();
  const inMemory = 'In-memory fallback';

  return NextResponse.json({
    checkedAt: new Date().toISOString(),
    hostelData: supabaseConfigured ? 'Supabase' : blobConfigured ? 'Vercel Blob' : inMemory,
    adminAndReportData: blobConfigured ? 'Vercel Blob' : inMemory,
    scheduledTasks: 'Not configured',
  });
}
