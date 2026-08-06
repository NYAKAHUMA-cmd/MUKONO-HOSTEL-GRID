const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });

function parseDotEnv(filePath) {
  try {
    const src = fs.readFileSync(filePath, 'utf8');
    const out = {};
    src.split(/\r?\n/).forEach((line) => {
      if (!line) return;
      const t = line.trim();
      if (!t || t.startsWith('#')) return;
      const i = t.indexOf('=');
      if (i > -1) {
        const k = t.slice(0, i).trim();
        let v = t.slice(i + 1);
        if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1);
        out[k] = v;
      }
    });
    return out;
  } catch (err) {
    return {};
  }
}

async function run(){
  const parsed = parseDotEnv(path.resolve(__dirname, '../.env.local'));
  const SUPABASE_URL = parsed.SUPABASE_URL || process.env.SUPABASE_URL;
  const SUPABASE_KEY = parsed.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  console.log('Loaded SUPABASE_URL:', SUPABASE_URL ? SUPABASE_URL.slice(0,40) + '...' : null);
  console.log('Loaded SUPABASE_KEY length:', SUPABASE_KEY ? SUPABASE_KEY.length : null);
  if(!SUPABASE_URL || !SUPABASE_KEY){
    console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
    process.exit(1);
  }

  const baseUrl = normalizeSupabaseUrl(SUPABASE_URL);
  const srcPath = path.resolve('src/lib/hostelData.ts');
  if(!fs.existsSync(srcPath)){
    console.error('hostelData.ts not found at', srcPath);
    process.exit(1);
  }

  function normalizeSupabaseUrl(rawUrl) {
    try {
      const parsed = new URL(rawUrl.trim());
      return `${parsed.protocol}//${parsed.hostname}${parsed.port ? `:${parsed.port}` : ''}`;
    } catch {
      return rawUrl.trim().replace(/\/+$/, '');
    }
  }

  const src = fs.readFileSync(srcPath,'utf8');
  const m = src.match(/export const hostelData[^=]*=\s*(\[[\s\S]*?\]);/m);
  if(!m){
    console.error('Failed to extract hostelData array from hostelData.ts');
    process.exit(1);
  }
  const arrText = m[1];
  // Evaluate the array text in a safe-ish context
  let data;
  try{
    data = Function('return ' + arrText)();
  }catch(err){
    console.error('Failed to eval hostelData array:', err);
    process.exit(1);
  }

  const rows = data.map((hostel)=>({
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
    photos: hostel.photoGallery ? hostel.photoGallery.map(p=>p.src) : [],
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

  const supabase = createClient(baseUrl, SUPABASE_KEY, { auth: { persistSession: false } });
  console.log('Upserting', rows.length, 'rows into hostels table...');
  const { data: res, error } = await supabase.from('hostels').upsert(rows);
  if(error){
    console.error('Supabase upsert error:', error);
    process.exit(1);
  }
  console.log('Seed complete. Upserted rows:', Array.isArray(res) ? res.length : res);
}

run().catch(err=>{ console.error(err); process.exit(1); });
