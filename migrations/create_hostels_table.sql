-- Create `hostels` table expected by seedHostels.js
-- Run this in your Supabase SQL editor

CREATE TABLE IF NOT EXISTS public.hostels (
  id text PRIMARY KEY,
  name text,
  price_min integer,
  price_max integer,
  self_contained boolean,
  distance_from_campus_minutes integer,
  room_status text,
  verified boolean,
  safety jsonb,
  img text,
  img_alt text,
  contact text,
  walk_distance text,
  price_label text,
  price_range text,
  room_type text,
  status_label text,
  main_image text,
  photos jsonb,
  house_rules text,
  maps_url text,
  gps_pin text,
  phone text,
  whatsapp text,
  subscription_status text,
  trial_start_date date,
  subscription_expiry_date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create a migration-friendly upsert helper: enable row-level security off for convenience
-- ALTER TABLE public.hostels ENABLE ROW LEVEL SECURITY; -- modify as needed
