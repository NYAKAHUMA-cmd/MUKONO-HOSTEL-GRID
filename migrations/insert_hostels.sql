-- Generated insert for initial hostel data (example). Run these in Supabase SQL editor.
BEGIN;

INSERT INTO hostels (id, name, price_min, price_max, self_contained, distance_from_campus_minutes, room_status, verified, safety, img, img_alt, contact, walk_distance, price_label, price_range, room_type, status_label, main_image, photos, house_rules, maps_url, gps_pin, phone, whatsapp, subscription_status, trial_start_date, subscription_expiry_date, created_at, updated_at)
VALUES (
  'h1',
  'Sunrise Hostel',
  180000,
  250000,
  true,
  5,
  'available',
  true,
  '{"fence":true,"cctv":true,"guard":true,"gate_curfew":true,"curfew_time":"10:00 PM"}',
  'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&q=80',
  'Clean self-contained hostel room with bed, desk and window near UCU campus Mukono',
  '+256700000001',
  '5 min walk from UCU campus',
  'UGX 180,000',
  '– 250,000 / month',
  'Self-contained',
  'Rooms Available',
  'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1200&q=80',
  '["https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&q=80","https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80","https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80"]',
  'No visitors after 10pm. Water available 24/7. Power backup generator. No cooking in rooms. Quiet hours from 10pm–6am.',
  'https://www.google.com/maps/dir/?api=1&destination=0.3476,32.9053',
  '0.3476, 32.9053',
  '+256700000001',
  '256700000001',
  'lapsed',
  '2025-02-01',
  '2025-06-01',
  now(),
  now()
);

-- Repeat for other hostels (h2..h6) or adapt this file to generate full INSERTs.

COMMIT;
