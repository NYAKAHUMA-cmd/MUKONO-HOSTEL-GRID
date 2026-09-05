const path = require('path');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });
const candidateColumns = [
  'id',
  'name',
  'price_min',
  'price_max',
  'self_contained',
  'distance_from_campus_minutes',
  'room_status',
  'verified',
  'safety',
  'img',
  'img_alt',
  'contact',
  'walk_distance',
  'price_label',
  'price_range',
  'room_type',
  'status_label',
  'main_image',
  'photos',
  'house_rules',
  'maps_url',
  'gps_pin',
  'phone',
  'whatsapp',
  'subscription_status',
  'trial_start_date',
  'subscription_expiry_date',
  'created_at',
  'updated_at'
];

(async () => {
  for (const col of candidateColumns) {
    try {
      const { data, error } = await supabase.from('hostels').select(col).limit(1);
      if (error) {
        console.log('MISSING', col, error.message);
      } else {
        console.log('HAS', col, data && data.length >= 0 ? 'ok' : 'ok');
      }
    } catch (err) {
      console.log('ERR', col, err.message || err);
    }
  }
})();
