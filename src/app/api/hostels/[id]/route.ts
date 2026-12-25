import { NextResponse } from 'next/server';
import { normalizeHostelRecord, mapHostelInputToSupabaseRecord, type HostelData } from '../../../../lib/hostelData';
import { deleteStoredHostel, listStoredHostels, updateStoredHostel } from '../../../../lib/hostelStore';
import { deleteStoredInterestsForHostel } from '../../../../lib/recordStore';
import { getSupabaseAdmin } from '../../../../lib/supabaseAdmin';
import { isFirebaseAdminConfigured } from '../../../../lib/firebaseConfig';
import { deleteInterestRequestsByHostelId } from '../../../../lib/interestData';
import { deleteReportsByHostelId } from '../../../../lib/reportData';
import { requireAdmin, requireSuperAdmin } from '../../../../lib/requireAdmin';

// Reads reflect blob storage, which changes at runtime.
export const dynamic = 'force-dynamic';

const defaultSafety: HostelData['safety'] = {
  fence: false,
  cctv: false,
  guard: false,
  gate_curfew: false,
  curfew_time: 'No curfew',
};

const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY;
const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET;
const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;

function extractCloudinaryPublicId(url: string) {
  try {
    const parsed = new URL(url);
    const match = parsed.pathname.match(/\/image\/upload\/(?:v\d+\/)?(.+?)$/);
    if (!match || !match[1]) return null;
    const publicId = decodeURIComponent(match[1]);
    return publicId.replace(/\.[a-zA-Z0-9]+$/, '');
  } catch {
    return null;
  }
}

async function deleteCloudinaryImage(url: string) {
  if (!CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET || !CLOUDINARY_CLOUD_NAME) {
    return { success: false, message: 'Cloudinary credentials are not configured.' };
  }

  const publicId = extractCloudinaryPublicId(url);
  if (!publicId) {
    return { success: false, message: 'Could not extract Cloudinary public ID.' };
  }

  const deleteUrl = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/resources/image/upload/${encodeURIComponent(publicId)}`;
  const auth = Buffer.from(`${CLOUDINARY_API_KEY}:${CLOUDINARY_API_SECRET}`).toString('base64');

  const response = await fetch(deleteUrl, {
    method: 'DELETE',
    headers: {
      Authorization: `Basic ${auth}`,
    },
  });

  if (!response.ok) {
    const body = await response.text();
    return { success: false, message: `Cloudinary delete failed (${response.status}): ${body}` };
  }

  return { success: true };
}

function toHostelPayload(doc: { id: string; data: () => Record<string, unknown> }) {
  const data = doc.data() as Partial<HostelData>;
  return { id: doc.id, ...data } as HostelData & { id: string };
}

function normalizeSafety<T extends Partial<HostelData>>(hostel: T): T & { safety: HostelData['safety'] } {
  return {
    ...hostel,
    safety: { ...defaultSafety, ...(hostel.safety ?? {}) },
    is_boosted: typeof hostel.is_boosted === 'boolean' ? hostel.is_boosted : false,
  } as T & { safety: HostelData['safety'] };
}

async function getHostel(id: string) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const stored = await listStoredHostels(true);
    return stored.find((hostel) => hostel.id === id) ?? null;
  }

  const { data, error } = await supabase.from('hostels').select('*').eq('id', id).maybeSingle();
  if (error) {
    throw error;
  }

  return data ? normalizeHostelRecord(data as Record<string, unknown>) : null;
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
  const guard = await requireAdmin(id);
  if ('response' in guard) return guard.response;
  const body = await request.json();

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const updated = await updateStoredHostel(id, body ?? {});
    if (!updated) {
      return NextResponse.json({ error: 'Hostel not found' }, { status: 404 });
    }
    return NextResponse.json(updated);
  }

  const { data: existingHostel, error: fetchError } = await supabase
    .from('hostels')
    .select('photos')
    .eq('id', id)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  const cleanupWarnings: string[] = [];
  const previousPhotos = Array.isArray(existingHostel?.photos) ? existingHostel.photos : [];
  const incomingPhotos = Array.isArray(body?.photos) ? body.photos : null;

  if (incomingPhotos) {
    const keptPhotoSet = new Set(incomingPhotos.filter((url: unknown) => typeof url === 'string'));
    const deletedPhotos = previousPhotos.filter((url) => !keptPhotoSet.has(url));

    await Promise.all(
      deletedPhotos.map(async (photoUrl) => {
        try {
          const result = await deleteCloudinaryImage(photoUrl);
          if (!result.success) {
            cleanupWarnings.push(`Failed to remove Cloudinary asset for ${photoUrl}: ${result.message}`);
          }
        } catch (error) {
          cleanupWarnings.push(`Cloudinary cleanup error for ${photoUrl}: ${error instanceof Error ? error.message : String(error)}`);
        }
      })
    );
  }

  const updatePayload = Object.fromEntries(
    Object.entries(mapHostelInputToSupabaseRecord(body)).filter(([, value]) => value !== undefined)
  );

  const { data, error } = await supabase
    .from('hostels')
    .update({ ...updatePayload, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const responsePayload = { ...data } as any;
  if (cleanupWarnings.length > 0) {
    responsePayload.cloudinary_cleanup_warnings = cleanupWarnings;
  }

  return NextResponse.json(responsePayload);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const guard = await requireAdmin(id);
  if ('response' in guard) return guard.response;
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    const removed = await deleteStoredHostel(id);
    if (!removed) {
      return NextResponse.json({ error: 'Hostel not found' }, { status: 404 });
    }

    await deleteStoredInterestsForHostel(id);
    deleteInterestRequestsByHostelId(id);
    deleteReportsByHostelId(id);

    return NextResponse.json({ success: true, message: 'Hostel deleted successfully.' });
  }

  const { data: existingHostel, error: existingError } = await supabase.from('hostels').select('id').eq('id', id).maybeSingle();
  if (existingError) {
    return NextResponse.json({ error: existingError.message }, { status: 500 });
  }

  if (!existingHostel) {
    return NextResponse.json({ error: 'Hostel not found' }, { status: 404 });
  }

  const { error: interestsError } = await supabase.from('interest_requests').delete().eq('hostel_id', id);
  if (interestsError) {
    return NextResponse.json({ error: interestsError.message }, { status: 500 });
  }

  deleteReportsByHostelId(id);

  const { data: deletedHostel, error: deleteError } = await supabase
    .from('hostels')
    .delete()
    .eq('id', id)
    .select()
    .maybeSingle();

  if (deleteError) {
    return NextResponse.json({ error: deleteError.message }, { status: 500 });
  }

  if (!deletedHostel) {
    return NextResponse.json({ error: 'Hostel not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, message: 'Hostel deleted successfully.', hostel: deletedHostel });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const guard = await requireSuperAdmin();
  if ('response' in guard) return guard.response;
  const body = await request.json();

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase is not configured' }, { status: 500 });
  }

  const upsertPayload = {
    id,
    ...Object.fromEntries(Object.entries(mapHostelInputToSupabaseRecord(body)).filter(([, value]) => value !== undefined)),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase.from('hostels').upsert(upsertPayload).select().maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
