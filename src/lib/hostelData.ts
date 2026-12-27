export type RoomStatus = 'available' | 'soon_available' | 'full';
export type SubscriptionStatus = 'trial' | 'active' | 'lapsed';
export type PipelineStatus = 'prospective' | 'visited' | 'photos_pending' | 'owner_contacted' | 'ready_for_listing';

export interface SafetyFeatures {
  fence: boolean;
  cctv: boolean;
  guard: boolean;
  gate_curfew: boolean;
  curfew_time: string;
}

export interface HostelData {
  id: string;
  name: string;
  price_min: number;
  price_max: number;
  self_contained: boolean;
  distance_from_campus_minutes: number;
  room_status: RoomStatus;
  verified: boolean;
  safety: SafetyFeatures;
  img: string;
  imgAlt: string;
  contact: string;
  walkDistance: string;
  priceLabel: string;
  priceRange: string;
  roomType: string;
  statusLabel: string;
  mainImage: string;
  photoGallery: Array<{ id: string; src: string; alt: string }>;
  houseRules: string;
  mapsUrl: string;
  gpsPin: string;
  phone: string;
  whatsapp: string;
  subscription_status: SubscriptionStatus;
  trial_start_date: string;
  subscription_expiry_date: string;
  pipeline_status: PipelineStatus;
  is_boosted: boolean;
}

const defaultSafety: SafetyFeatures = {
  fence: false,
  cctv: false,
  guard: false,
  gate_curfew: false,
  curfew_time: 'No curfew',
};

function toString(value: unknown) {
  return typeof value === 'string' ? value : '';
}

function toNumber(value: unknown) {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function toBoolean(value: unknown) {
  return typeof value === 'boolean' ? value : false;
}

function parseGpsPin(value: unknown, latitude: unknown, longitude: unknown) {
  if (typeof value === 'string' && value.trim() !== '') {
    return value;
  }
  if (typeof latitude === 'number' && typeof longitude === 'number') {
    return `${latitude},${longitude}`;
  }
  if (typeof latitude === 'string' && typeof longitude === 'string' && latitude.trim() !== '' && longitude.trim() !== '') {
    return `${latitude},${longitude}`;
  }
  if (typeof value === 'string') {
    const match = value.match(/@?(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
    if (match) return `${match[1]},${match[2]}`;
  }
  return '';
}

export function normalizeHostelRecord(hostel: Record<string, unknown>): HostelData {
  const safetySource = (hostel.safety as Record<string, unknown> | undefined) ?? {};
  const safety = {
    ...defaultSafety,
    ...safetySource,
    fence: typeof hostel.fence === 'boolean' ? hostel.fence : defaultSafety.fence,
    cctv: typeof hostel.cctv === 'boolean' ? hostel.cctv : defaultSafety.cctv,
    guard: typeof hostel.guard === 'boolean' ? hostel.guard : defaultSafety.guard,
    gate_curfew: typeof hostel.gate_curfew === 'boolean' ? hostel.gate_curfew : defaultSafety.gate_curfew,
    curfew_time:
      typeof safetySource.curfew_time === 'string'
        ? safetySource.curfew_time
        : typeof hostel.curfew_time === 'string'
        ? hostel.curfew_time
        : defaultSafety.curfew_time,
  } as SafetyFeatures;

  const rawPhotos = Array.isArray(hostel.photos) ? hostel.photos.filter((item): item is string => typeof item === 'string') : [];
  const photoGallery = rawPhotos.length
    ? rawPhotos.map((src, idx) => ({ id: `${hostel.id ?? 'hostel'}-p${idx + 1}`, src, alt: '' }))
    : Array.isArray(hostel.photoGallery)
    ? (hostel.photoGallery as Array<Record<string, unknown>>).map((photo, idx) => ({
        id: typeof photo?.id === 'string' ? photo.id : `${hostel.id ?? 'hostel'}-p${idx + 1}`,
        src: typeof photo?.src === 'string' ? photo.src : '',
        alt: typeof photo?.alt === 'string' ? photo.alt : '',
      }))
    : [];

  const roomStatus = toString(hostel.room_status);
  const pipelineStatus = toString(hostel.pipeline_status);
  const subscriptionStatus = toString(hostel.subscription_status);

  return {
    id: toString(hostel.id),
    name: toString(hostel.name),
    price_min: toNumber(hostel.price_min),
    price_max: toNumber(hostel.price_max),
    self_contained: toBoolean(hostel.self_contained),
    distance_from_campus_minutes: toNumber(hostel.distance_from_campus_minutes),
    room_status: ['available', 'soon_available', 'full'].includes(roomStatus) ? (roomStatus as any) : 'available',
    verified: toBoolean(hostel.verified),
    safety,
    img: toString(hostel.img),
    imgAlt: toString(hostel.imgAlt || hostel.name),
    contact: toString(hostel.contact),
    walkDistance: toString(hostel.walkDistance),
    priceLabel: toString(hostel.priceLabel),
    priceRange: toString(hostel.priceRange),
    roomType: toString(hostel.roomType),
    statusLabel: toString(hostel.statusLabel),
    mainImage: toString(hostel.mainImage),
    photoGallery,
    houseRules: toString(hostel.houseRules ?? hostel.house_rules),
    mapsUrl: toString(hostel.mapsUrl ?? hostel.maps_url),
    gpsPin: parseGpsPin(hostel.gpsPin ?? hostel.gps_pin ?? hostel.maps_url, hostel.latitude, hostel.longitude),
    phone: toString(hostel.phone),
    whatsapp: toString(hostel.whatsapp),
    subscription_status: ['trial', 'active', 'lapsed'].includes(subscriptionStatus) ? (subscriptionStatus as any) : 'trial',
    trial_start_date: toString(hostel.trial_start_date),
    subscription_expiry_date: toString(hostel.subscription_expiry_date),
    pipeline_status: ['prospective', 'visited', 'photos_pending', 'owner_contacted', 'ready_for_listing'].includes(pipelineStatus)
      ? (pipelineStatus as any)
      : 'prospective',
    is_boosted: toBoolean(hostel.is_boosted),
  };
}

export function mapHostelInputToSupabaseRecord(body: Record<string, unknown>) {
  const safety = (body.safety as Record<string, unknown> | undefined) ?? {};
  const photoGallery = Array.isArray(body.photoGallery) ? body.photoGallery : [];
  const photos = Array.isArray(body.photos)
    ? body.photos.filter((item): item is string => typeof item === 'string')
    : photoGallery
    ? photoGallery
        .map((item) => (item as Record<string, unknown>)?.src)
        .filter((src): src is string => typeof src === 'string')
    : [];

  return {
    name: typeof body.name === 'string' ? body.name : undefined,
    price_min: typeof body.price_min === 'number' ? body.price_min : typeof body.price_min === 'string' ? Number(body.price_min) : undefined,
    price_max: typeof body.price_max === 'number' ? body.price_max : typeof body.price_max === 'string' ? Number(body.price_max) : undefined,
    self_contained: typeof body.self_contained === 'boolean' ? body.self_contained : undefined,
    distance_from_campus_minutes:
      typeof body.distance_from_campus_minutes === 'number'
        ? body.distance_from_campus_minutes
        : typeof body.distance_from_campus_minutes === 'string'
        ? Number(body.distance_from_campus_minutes)
        : undefined,
    room_status: typeof body.room_status === 'string' ? body.room_status : undefined,
    verified: typeof body.verified === 'boolean' ? body.verified : undefined,
    fence: typeof safety.fence === 'boolean' ? safety.fence : undefined,
    cctv: typeof safety.cctv === 'boolean' ? safety.cctv : undefined,
    guard: typeof safety.guard === 'boolean' ? safety.guard : undefined,
    gate_curfew: typeof safety.gate_curfew === 'boolean' ? safety.gate_curfew : undefined,
    house_rules: typeof body.houseRules === 'string' ? body.houseRules : undefined,
    maps_url: typeof body.mapsUrl === 'string' ? body.mapsUrl : undefined,
    whatsapp: typeof body.whatsapp === 'string' ? body.whatsapp : undefined,
    photos: photos.length > 0 ? photos : undefined,
    subscription_status: typeof body.subscription_status === 'string' ? body.subscription_status : undefined,
    trial_start_date: typeof body.trial_start_date === 'string' ? body.trial_start_date : undefined,
    subscription_expiry_date: typeof body.subscription_expiry_date === 'string' ? body.subscription_expiry_date : undefined,
    pipeline_status: typeof body.pipeline_status === 'string' ? body.pipeline_status : undefined,
    is_boosted: typeof body.is_boosted === 'boolean' ? body.is_boosted : undefined,
  };
}

export const hostelData: HostelData[] = [
  {
    id: 'h1',
    name: "Staff Quarters",
    price_min: 120000,
    price_max: 180000,
    self_contained: true,
    distance_from_campus_minutes: 16,
    room_status: 'available',
    verified: true,
    safety: { fence: true, cctv: true, guard: false, gate_curfew: true, curfew_time: '22:00' },
    img: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=900&q=80',
    imgAlt: "Staff Quarters \u2014 room with bed and desk",
    contact: 'Caretaker on site',
    walkDistance: '16 min walk from UCU main gate',
    priceLabel: 'UGX 120,000',
    priceRange: '– UGX 180,000 / semester',
    roomType: 'Self-contained',
    statusLabel: 'Rooms Available',
    mainImage: 'https://upload.wikimedia.org/wikipedia/commons/4/4c/Mukono_Intersection.jpg',
    photoGallery: [
      { id: 'h1-p1', src: 'https://upload.wikimedia.org/wikipedia/commons/4/4c/Mukono_Intersection.jpg', alt: "Mukono town centre" },
      { id: 'h1-p2', src: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=900&q=80', alt: "Room with bed and desk" },
      { id: 'h1-p3', src: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=900&q=80', alt: "Bathroom with tiled walls" },
    ],
    houseRules: 'Quiet hours after 22:00. Visitors signed in at the gate. Rent per semester, paid in advance.',
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=0.36072,32.75745',
    gpsPin: '0.36072,32.75745',
    phone: '+256770111111',
    whatsapp: '256770111111',
    subscription_status: 'active',
    trial_start_date: '2026-09-01',
    subscription_expiry_date: '2027-01-01',
    pipeline_status: 'ready_for_listing',
    is_boosted: true,
  },
  {
    id: 'h2',
    name: "Amazing Grace Boy's Hostel",
    price_min: 180000,
    price_max: 260000,
    self_contained: false,
    distance_from_campus_minutes: 20,
    room_status: 'available',
    verified: false,
    safety: { fence: true, cctv: false, guard: true, gate_curfew: true, curfew_time: '22:00' },
    img: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=900&q=80',
    imgAlt: "Amazing Grace Boy's Hostel \u2014 bathroom with tiled walls",
    contact: 'Caretaker on site',
    walkDistance: '20 min walk from UCU main gate',
    priceLabel: 'UGX 180,000',
    priceRange: '– UGX 260,000 / semester',
    roomType: 'Shared facilities',
    statusLabel: 'Rooms Available',
    mainImage: 'https://upload.wikimedia.org/wikipedia/commons/c/ce/UCU_Graduation_2006.jpg',
    photoGallery: [
      { id: 'h2-p1', src: 'https://upload.wikimedia.org/wikipedia/commons/c/ce/UCU_Graduation_2006.jpg', alt: "Uganda Christian University graduation" },
      { id: 'h2-p2', src: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=900&q=80', alt: "Bathroom with tiled walls" },
      { id: 'h2-p3', src: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=900&q=80', alt: "Compound and security gate" },
    ],
    houseRules: 'Quiet hours after 22:00. Visitors signed in at the gate. Rent per semester, paid in advance.',
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=0.35085,32.74091',
    gpsPin: '0.35085,32.74091',
    phone: '+256770222222',
    whatsapp: '256770222222',
    subscription_status: 'active',
    trial_start_date: '2026-09-02',
    subscription_expiry_date: '2027-01-02',
    pipeline_status: 'ready_for_listing',
    is_boosted: false,
  },
  {
    id: 'h3',
    name: "Mama Nalongo Hostel",
    price_min: 250000,
    price_max: 380000,
    self_contained: true,
    distance_from_campus_minutes: 20,
    room_status: 'soon_available',
    verified: true,
    safety: { fence: true, cctv: true, guard: true, gate_curfew: true, curfew_time: '22:00' },
    img: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=900&q=80',
    imgAlt: "Mama Nalongo Hostel \u2014 compound and security gate",
    contact: 'Caretaker on site',
    walkDistance: '20 min walk from UCU main gate',
    priceLabel: 'UGX 250,000',
    priceRange: '– UGX 380,000 / semester',
    roomType: 'Self-contained',
    statusLabel: 'Coming Soon',
    mainImage: 'https://upload.wikimedia.org/wikipedia/commons/c/c3/Hamu_Mukasa_Library.jpg',
    photoGallery: [
      { id: 'h3-p1', src: 'https://upload.wikimedia.org/wikipedia/commons/c/c3/Hamu_Mukasa_Library.jpg', alt: "Hamu Mukasa Library on the UCU campus" },
      { id: 'h3-p2', src: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=900&q=80', alt: "Compound and security gate" },
      { id: 'h3-p3', src: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900&q=80', alt: "Shared lounge" },
    ],
    houseRules: 'Quiet hours after 22:00. Visitors signed in at the gate. Rent per semester, paid in advance.',
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=0.362,32.74842',
    gpsPin: '0.362,32.74842',
    phone: '+256770333333',
    whatsapp: '256770333333',
    subscription_status: 'active',
    trial_start_date: '2026-09-03',
    subscription_expiry_date: '2027-01-03',
    pipeline_status: 'ready_for_listing',
    is_boosted: false,
  },
  {
    id: 'h4',
    name: "Bishop Kamanyire",
    price_min: 140000,
    price_max: 200000,
    self_contained: false,
    distance_from_campus_minutes: 21,
    room_status: 'available',
    verified: true,
    safety: { fence: true, cctv: false, guard: false, gate_curfew: true, curfew_time: '22:00' },
    img: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900&q=80',
    imgAlt: "Bishop Kamanyire \u2014 shared lounge",
    contact: 'Caretaker on site',
    walkDistance: '21 min walk from UCU main gate',
    priceLabel: 'UGX 140,000',
    priceRange: '– UGX 200,000 / semester',
    roomType: 'Shared facilities',
    statusLabel: 'Rooms Available',
    mainImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Monuments_At_Uganda_Christian_University_%289%29.jpg/1280px-Monuments_At_Uganda_Christian_University_%289%29.jpg',
    photoGallery: [
      { id: 'h4-p1', src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Monuments_At_Uganda_Christian_University_%289%29.jpg/1280px-Monuments_At_Uganda_Christian_University_%289%29.jpg', alt: "Monuments at Uganda Christian University" },
      { id: 'h4-p2', src: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900&q=80', alt: "Shared lounge" },
      { id: 'h4-p3', src: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=900&q=80', alt: "Room with bed and desk" },
    ],
    houseRules: 'Quiet hours after 22:00. Visitors signed in at the gate. Rent per semester, paid in advance.',
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=0.35056,32.73993',
    gpsPin: '0.35056,32.73993',
    phone: '+256770444444',
    whatsapp: '256770444444',
    subscription_status: 'trial',
    trial_start_date: '2026-09-04',
    subscription_expiry_date: '2027-01-04',
    pipeline_status: 'ready_for_listing',
    is_boosted: false,
  },
  {
    id: 'h5',
    name: "Honours collage",
    price_min: 200000,
    price_max: 300000,
    self_contained: true,
    distance_from_campus_minutes: 21,
    room_status: 'full',
    verified: false,
    safety: { fence: true, cctv: true, guard: true, gate_curfew: true, curfew_time: '22:00' },
    img: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=900&q=80',
    imgAlt: "Honours collage \u2014 room with bed and desk",
    contact: 'Caretaker on site',
    walkDistance: '21 min walk from UCU main gate',
    priceLabel: 'UGX 200,000',
    priceRange: '– UGX 300,000 / semester',
    roomType: 'Self-contained',
    statusLabel: 'Full',
    mainImage: 'https://upload.wikimedia.org/wikipedia/commons/8/89/Bishop_Tucker_Library.jpg',
    photoGallery: [
      { id: 'h5-p1', src: 'https://upload.wikimedia.org/wikipedia/commons/8/89/Bishop_Tucker_Library.jpg', alt: "Bishop Tucker Library" },
      { id: 'h5-p2', src: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=900&q=80', alt: "Room with bed and desk" },
      { id: 'h5-p3', src: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=900&q=80', alt: "Bathroom with tiled walls" },
    ],
    houseRules: 'Quiet hours after 22:00. Visitors signed in at the gate. Rent per semester, paid in advance.',
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=0.35532,32.74144',
    gpsPin: '0.35532,32.74144',
    phone: '+256770555555',
    whatsapp: '256770555555',
    subscription_status: 'trial',
    trial_start_date: '2026-09-05',
    subscription_expiry_date: '2027-01-05',
    pipeline_status: 'visited',
    is_boosted: false,
  },
  {
    id: 'h6',
    name: "MC HOSTELS",
    price_min: 160000,
    price_max: 240000,
    self_contained: false,
    distance_from_campus_minutes: 21,
    room_status: 'available',
    verified: true,
    safety: { fence: true, cctv: false, guard: true, gate_curfew: true, curfew_time: '22:00' },
    img: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=900&q=80',
    imgAlt: "MC HOSTELS \u2014 bathroom with tiled walls",
    contact: 'Caretaker on site',
    walkDistance: '21 min walk from UCU main gate',
    priceLabel: 'UGX 160,000',
    priceRange: '– UGX 240,000 / semester',
    roomType: 'Shared facilities',
    statusLabel: 'Rooms Available',
    mainImage: 'https://upload.wikimedia.org/wikipedia/commons/4/4c/Mukono_Intersection.jpg',
    photoGallery: [
      { id: 'h6-p1', src: 'https://upload.wikimedia.org/wikipedia/commons/4/4c/Mukono_Intersection.jpg', alt: "Mukono town centre" },
      { id: 'h6-p2', src: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=900&q=80', alt: "Bathroom with tiled walls" },
      { id: 'h6-p3', src: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=900&q=80', alt: "Compound and security gate" },
    ],
    houseRules: 'Quiet hours after 22:00. Visitors signed in at the gate. Rent per semester, paid in advance.',
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=0.36093,32.7449',
    gpsPin: '0.36093,32.7449',
    phone: '+256770666666',
    whatsapp: '256770666666',
    subscription_status: 'trial',
    trial_start_date: '2026-09-06',
    subscription_expiry_date: '2027-01-06',
    pipeline_status: 'visited',
    is_boosted: false,
  },
  {
    id: 'h7',
    name: "New Sabiti Hall",
    price_min: 300000,
    price_max: 450000,
    self_contained: true,
    distance_from_campus_minutes: 21,
    room_status: 'available',
    verified: true,
    safety: { fence: true, cctv: true, guard: false, gate_curfew: true, curfew_time: '22:00' },
    img: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=900&q=80',
    imgAlt: "New Sabiti Hall \u2014 compound and security gate",
    contact: 'Caretaker on site',
    walkDistance: '21 min walk from UCU main gate',
    priceLabel: 'UGX 300,000',
    priceRange: '– UGX 450,000 / semester',
    roomType: 'Self-contained',
    statusLabel: 'Rooms Available',
    mainImage: 'https://upload.wikimedia.org/wikipedia/commons/c/ce/UCU_Graduation_2006.jpg',
    photoGallery: [
      { id: 'h7-p1', src: 'https://upload.wikimedia.org/wikipedia/commons/c/ce/UCU_Graduation_2006.jpg', alt: "Uganda Christian University graduation" },
      { id: 'h7-p2', src: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=900&q=80', alt: "Compound and security gate" },
      { id: 'h7-p3', src: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900&q=80', alt: "Shared lounge" },
    ],
    houseRules: 'Quiet hours after 22:00. Visitors signed in at the gate. Rent per semester, paid in advance.',
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=0.35205,32.74048',
    gpsPin: '0.35205,32.74048',
    phone: '+256770777777',
    whatsapp: '256770777777',
    subscription_status: 'trial',
    trial_start_date: '2026-09-07',
    subscription_expiry_date: '2027-01-07',
    pipeline_status: 'visited',
    is_boosted: false,
  },
  {
    id: 'h8',
    name: "Nsibambi",
    price_min: 130000,
    price_max: 190000,
    self_contained: false,
    distance_from_campus_minutes: 21,
    room_status: 'soon_available',
    verified: false,
    safety: { fence: true, cctv: false, guard: true, gate_curfew: true, curfew_time: '22:00' },
    img: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900&q=80',
    imgAlt: "Nsibambi \u2014 shared lounge",
    contact: 'Caretaker on site',
    walkDistance: '21 min walk from UCU main gate',
    priceLabel: 'UGX 130,000',
    priceRange: '– UGX 190,000 / semester',
    roomType: 'Shared facilities',
    statusLabel: 'Coming Soon',
    mainImage: 'https://upload.wikimedia.org/wikipedia/commons/c/c3/Hamu_Mukasa_Library.jpg',
    photoGallery: [
      { id: 'h8-p1', src: 'https://upload.wikimedia.org/wikipedia/commons/c/c3/Hamu_Mukasa_Library.jpg', alt: "Hamu Mukasa Library on the UCU campus" },
      { id: 'h8-p2', src: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900&q=80', alt: "Shared lounge" },
      { id: 'h8-p3', src: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=900&q=80', alt: "Room with bed and desk" },
    ],
    houseRules: 'Quiet hours after 22:00. Visitors signed in at the gate. Rent per semester, paid in advance.',
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=0.35238,32.74021',
    gpsPin: '0.35238,32.74021',
    phone: '+256770888888',
    whatsapp: '256770888888',
    subscription_status: 'trial',
    trial_start_date: '2026-09-08',
    subscription_expiry_date: '2027-01-08',
    pipeline_status: 'visited',
    is_boosted: false,
  },
];

export const hostelMap: Record<string, HostelData> = Object.fromEntries(hostelData.map((hostel) => [hostel.id, hostel] as const));

export function getHostelById(id: string): HostelData | null {
  return hostelMap[id] ?? null;
}

export function getAllHostels(): HostelData[] {
  return hostelData;
}

const DEFAULT_HOSTEL_IMAGE = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80';

export function addHostel(newHostel: Omit<HostelData, 'id' | 'priceLabel' | 'priceRange' | 'roomType' | 'statusLabel' | 'mainImage' | 'photoGallery'>): HostelData {
  const nextId = `h${hostelData.length + 1}`;
  const priceMin = toNumber(newHostel.price_min);
  const priceMax = toNumber(newHostel.price_max);
  const hostel: HostelData = {
    ...newHostel,
    id: nextId,
    price_min: priceMin,
    price_max: priceMax,
    priceLabel: `UGX ${priceMin.toLocaleString()}`,
    priceRange: `– ${priceMax.toLocaleString()} / month`,
    roomType: newHostel.self_contained ? 'Self-contained' : 'Shared',
    statusLabel:
      newHostel.room_status === 'available'
        ? 'Rooms Available'
        : newHostel.room_status === 'soon_available'
        ? 'Coming Soon'
        : 'Full',
    img: newHostel.img || DEFAULT_HOSTEL_IMAGE,
    mainImage: newHostel.img || DEFAULT_HOSTEL_IMAGE,
    photoGallery: [
      {
        id: `${nextId}-p1`,
        src: newHostel.img || DEFAULT_HOSTEL_IMAGE,
        alt: `${newHostel.name} main room`,
      },
      {
        id: `${nextId}-p2`,
        src: 'https://images.unsplash.com/photo-1494526585095-c41746248156?w=800&q=80',
        alt: `${newHostel.name} shared lounge`,
      },
      {
        id: `${nextId}-p3`,
        src: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800&q=80',
        alt: `${newHostel.name} hostel exterior`,
      },
    ],
    is_boosted: newHostel.is_boosted ?? false,
    pipeline_status: newHostel.pipeline_status ?? 'prospective',
  };

  hostelData.push(hostel);
  hostelMap[hostel.id] = hostel;
  return hostel;
}

export function updateLocalHostel(id: string, patch: Record<string, unknown>): HostelData | null {
  const index = hostelData.findIndex((hostel) => hostel.id === id);
  if (index === -1) return null;

  const merged = normalizeHostelRecord({
    ...hostelData[index],
    ...patch,
    id,
    safety: {
      ...hostelData[index].safety,
      ...((patch.safety as Record<string, unknown> | undefined) ?? {}),
    },
  });

  hostelData[index] = merged;
  hostelMap[id] = merged;
  return merged;
}

export function removeLocalHostelData(id: string): boolean {
  const index = hostelData.findIndex((hostel) => hostel.id === id);
  if (index === -1) return false;
  hostelData.splice(index, 1);
  delete hostelMap[id];
  return true;
}

export function sortHostelsByBoost(hostels: HostelData[]): HostelData[] {
  const subscriptionRank: Record<SubscriptionStatus, number> = { active: 0, trial: 1, lapsed: 2 };
  return [...hostels].sort((a, b) => {
    if (a.is_boosted !== b.is_boosted) {
      return a.is_boosted ? -1 : 1;
    }
    if (a.subscription_status !== b.subscription_status) {
      return subscriptionRank[a.subscription_status] - subscriptionRank[b.subscription_status];
    }
    if (a.distance_from_campus_minutes !== b.distance_from_campus_minutes) {
      return a.distance_from_campus_minutes - b.distance_from_campus_minutes;
    }
    return a.name.localeCompare(b.name);
  });
}
