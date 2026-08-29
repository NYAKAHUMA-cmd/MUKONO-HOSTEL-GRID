import { hostelData } from '../lib/hostelData';
import { getSupabaseAdmin } from '../lib/supabaseAdmin';

export async function seedHostels() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('Supabase env vars are required before seeding.');
  }

  const rows = hostelData.map((hostel) => ({
    id: hostel.id,
    name: hostel.name,
    price_min: hostel.price_min,
    price_max: hostel.price_max,
    self_contained: hostel.self_contained,
    distance_from_campus_minutes: hostel.distance_from_campus_minutes,
    room_status: hostel.room_status,
    verified: hostel.verified,
    safety: hostel.safety,
    img: hostel.img,
    img_alt: hostel.imgAlt,
    contact: hostel.contact,
    walk_distance: hostel.walkDistance,
    price_label: hostel.priceLabel,
    price_range: hostel.priceRange,
    room_type: hostel.roomType,
    status_label: hostel.statusLabel,
    main_image: hostel.mainImage,
    photos: hostel.photoGallery.map((p) => p.src),
    house_rules: hostel.houseRules,
    maps_url: hostel.mapsUrl,
    gps_pin: hostel.gpsPin,
    phone: hostel.phone,
    whatsapp: hostel.whatsapp,
    subscription_status: hostel.subscription_status,
    trial_start_date: hostel.trial_start_date,
    subscription_expiry_date: hostel.subscription_expiry_date,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }));

  const supabase = getSupabaseAdmin();
  if (!supabase) throw new Error('Supabase not configured');

  const { error } = await supabase.from('hostels').upsert(rows);
  if (error) throw error;
  return rows.length;
}

void seedHostels()
  .then((count) => {
    console.log(`Seeded ${count} hostels.`);
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
