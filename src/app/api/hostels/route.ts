import { NextResponse } from 'next/server';
import { addHostel, hostelData, sortHostelsByBoost, type HostelData } from '../../../lib/hostelData';
import { getSupabaseAdmin } from '../../../lib/supabaseAdmin';
import { isFirebaseAdminConfigured, getFirebaseAdminAuth } from '../../../lib/firebaseAdmin';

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
    is_boosted: typeof hostel.is_boosted === 'boolean' ? hostel.is_boosted : false,
  } as T & { safety: HostelData['safety'] };
}

async function listHostels(includeLapsed = false) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return sortHostelsByBoost(
      hostelData
        .filter((hostel) => includeLapsed || hostel.subscription_status !== 'lapsed')
        .map((hostel) => normalizeSafety(hostel))
    );
  }

  const { data, error } = await supabase
    .from('hostels')
    .select('*');

  if (error) {
    throw error;
  }

  const hostels = (data ?? []) as any[];
  return sortHostelsByBoost(
    hostels
      .filter((hostel) => includeLapsed || hostel.subscription_status !== 'lapsed')
      .map((hostel) => normalizeSafety(hostel))
  );
}

export async function GET() {
  const hostels = await listHostels(false);
  return NextResponse.json(hostels);
}

export async function POST(request: Request) {
  const body = await request.json();

  const hostelInput = {
    ...body,
    photoGallery: Array.isArray(body?.photoGallery) ? body.photoGallery : [],
    safety: body?.safety ?? {
      fence: true,
      cctv: true,
      guard: true,
      gate_curfew: true,
      curfew_time: '10:00 PM',
    },
  } as Omit<HostelData, 'id' | 'priceLabel' | 'priceRange' | 'roomType' | 'statusLabel' | 'mainImage' | 'photoGallery'> & {
    photoGallery?: Array<{ id: string; src: string; alt: string }>;
  };

  if (!hostelInput.name) {
    return NextResponse.json({ error: 'Hostel name is required' }, { status: 400 });
  }
  // If Supabase is configured, insert there. Otherwise fall back to in-memory
  const supabaseClient = getSupabaseAdmin();
  if (supabaseClient) {
    // Optionally create a Firebase Auth user for the hostel admin if provided
    let adminUid: string | undefined;
    try {
      if (body?.adminEmail && body?.adminPassword && isFirebaseAdminConfigured()) {
        const auth = getFirebaseAdminAuth();
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        const user = await auth.createUser({ email: body.adminEmail, password: body.adminPassword });
        adminUid = user.uid;
      }
    } catch (err) {
      // ignore auth creation failure and continue with DB insert
      console.error('Firebase auth create failed', err);
    }

    const insertPayload = {
      name: hostelInput.name,
      price_min: hostelInput.price_min,
      price_max: hostelInput.price_max,
      self_contained: hostelInput.self_contained,
      distance_from_campus_minutes: hostelInput.distance_from_campus_minutes,
      room_status: hostelInput.room_status,
      verified: hostelInput.verified,
      safety: hostelInput.safety,
      img: hostelInput.img,
      imgAlt: hostelInput.imgAlt,
      contact: hostelInput.contact,
      walkDistance: hostelInput.walkDistance,
      houseRules: hostelInput.houseRules,
      mapsUrl: hostelInput.mapsUrl,
      gpsPin: hostelInput.gpsPin,
      phone: hostelInput.phone,
      whatsapp: hostelInput.whatsapp,
      subscription_status: hostelInput.subscription_status ?? 'trial',
      trial_start_date: hostelInput.trial_start_date ?? new Date().toISOString().slice(0, 10),
      subscription_expiry_date: hostelInput.subscription_expiry_date ?? new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString().slice(0, 10),
      pipeline_status: hostelInput.pipeline_status ?? 'prospective',
      is_boosted: hostelInput.is_boosted ?? false,
      photos: Array.isArray(hostelInput.photoGallery) ? hostelInput.photoGallery.map((p) => p.src) : [],
      admin_uid: adminUid ?? null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as any;

    const { data, error } = await supabaseClient.from('hostels').insert([insertPayload]).select().single();

    if (error) {
      console.error(error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data, { status: 201 });
  }

  const hostel = addHostel(hostelInput as Omit<HostelData, 'id' | 'priceLabel' | 'priceRange' | 'roomType' | 'statusLabel' | 'mainImage' | 'photoGallery'>);
  return NextResponse.json(hostel, { status: 201 });
}
