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
    name: 'Sunrise Hostel',
    price_min: 180000,
    price_max: 250000,
    self_contained: true,
    distance_from_campus_minutes: 5,
    room_status: 'available',
    verified: true,
    safety: { fence: true, cctv: true, guard: true, gate_curfew: true, curfew_time: '10:00 PM' },
    img: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&q=80',
    imgAlt: 'Clean self-contained hostel room with bed, desk and window near UCU campus Mukono',
    contact: '+256700000001',
    walkDistance: '5 min walk from UCU campus',
    priceLabel: 'UGX 180,000',
    priceRange: '– 250,000 / month',
    roomType: 'Self-contained',
    statusLabel: 'Rooms Available',
    mainImage: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1200&q=80',
    photoGallery: [
      {
        id: 'h1p1',
        src: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&q=80',
        alt: 'Sunrise Hostel main room with bed and desk',
      },
      {
        id: 'h1p2',
        src: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80',
        alt: 'Sunrise Hostel bathroom with clean tiles and shower',
      },
      {
        id: 'h1p3',
        src: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80',
        alt: 'Sunrise Hostel compound with fenced perimeter and security gate',
      },
    ],
    houseRules:
      'No visitors after 10pm. Water available 24/7. Power backup generator. No cooking in rooms. Quiet hours from 10pm–6am.',
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=0.3476,32.9053',
    gpsPin: '0.3476, 32.9053',
    phone: '+256700000001',
    whatsapp: '256700000001',
    subscription_status: 'lapsed',
    trial_start_date: '2025-02-01',
    subscription_expiry_date: '2025-06-01',
    pipeline_status: 'ready_for_listing',
    is_boosted: false,
  },
  {
    id: 'h2',
    name: 'Grace Court Hostel',
    price_min: 120000,
    price_max: 180000,
    self_contained: false,
    distance_from_campus_minutes: 8,
    room_status: 'available',
    verified: true,
    safety: { fence: true, cctv: false, guard: true, gate_curfew: true, curfew_time: '10:30 PM' },
    img: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80',
    imgAlt: 'Shared hostel room with two beds and natural lighting near UCU campus',
    contact: '+256700000002',
    walkDistance: '8 min walk from UCU campus',
    priceLabel: 'UGX 120,000',
    priceRange: '– 180,000 / month',
    roomType: 'Shared',
    statusLabel: 'Rooms Available',
    mainImage: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1200&q=80',
    photoGallery: [
      {
        id: 'h2p1',
        src: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80',
        alt: 'Grace Court shared room with twin beds and windows',
      },
      {
        id: 'h2p2',
        src: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
        alt: 'Grace Court compound with quiet outdoor seating area',
      },
      {
        id: 'h2p3',
        src: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80',
        alt: 'Grace Court clean shared bathroom facilities',
      },
    ],
    houseRules:
      'No visitors after 10pm. Keep shared spaces clean. No cooking inside rooms. Respect quiet hours from 10pm–6am.',
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=0.3488,32.9065',
    gpsPin: '0.3488, 32.9065',
    phone: '+256700000002',
    whatsapp: '256700000002',
    subscription_status: 'lapsed',
    trial_start_date: '2025-01-01',
    subscription_expiry_date: '2026-01-01',
    pipeline_status: 'visited',
    is_boosted: false,
  },
  {
    id: 'h3',
    name: 'Canaan Heights',
    price_min: 200000,
    price_max: 300000,
    self_contained: true,
    distance_from_campus_minutes: 3,
    room_status: 'soon_available',
    verified: true,
    safety: { fence: true, cctv: true, guard: true, gate_curfew: false, curfew_time: 'No curfew' },
    img: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80',
    imgAlt: 'Modern self-contained hostel room with en-suite bathroom near UCU Mukono',
    contact: '+256700000003',
    walkDistance: '3 min walk from UCU campus',
    priceLabel: 'UGX 200,000',
    priceRange: '– 300,000 / month',
    roomType: 'Self-contained',
    statusLabel: 'Coming Soon',
    mainImage: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80',
    photoGallery: [
      {
        id: 'h3p1',
        src: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80',
        alt: 'Canaan Heights bedroom with private bathroom and desk',
      },
      {
        id: 'h3p2',
        src: 'https://images.unsplash.com/photo-1560185127-6f1dd5c946cc?w=800&q=80',
        alt: 'Canaan Heights shared lounge area with plants and seating',
      },
      {
        id: 'h3p3',
        src: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
        alt: 'Canaan Heights modern bathroom with clean fixtures',
      },
    ],
    houseRules:
      'Strictly no visitors after 11pm. Rooms must remain tidy. No cooking in rooms. Noise curfew from 10pm. Respect fellow students.',
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=0.3469,32.9048',
    gpsPin: '0.3469, 32.9048',
    phone: '+256700000003',
    whatsapp: '256700000003',
    subscription_status: 'trial',
    trial_start_date: '2025-03-01',
    subscription_expiry_date: '2025-07-01',
    pipeline_status: 'photos_pending',
    is_boosted: false,
  },
  {
    id: 'h4',
    name: 'Bethel Student Lodge',
    price_min: 100000,
    price_max: 150000,
    self_contained: false,
    distance_from_campus_minutes: 12,
    room_status: 'available',
    verified: false,
    safety: { fence: true, cctv: false, guard: false, gate_curfew: true, curfew_time: '10:00 PM' },
    img: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
    imgAlt: 'Affordable shared hostel room with clean facilities for UCU students in Mukono',
    contact: '+256700000004',
    walkDistance: '12 min walk from UCU campus',
    priceLabel: 'UGX 100,000',
    priceRange: '– 150,000 / month',
    roomType: 'Shared',
    statusLabel: 'Rooms Available',
    mainImage: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200&q=80',
    photoGallery: [
      {
        id: 'h4p1',
        src: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
        alt: 'Bethel Student Lodge shared room with several beds',
      },
      {
        id: 'h4p2',
        src: 'https://images.unsplash.com/photo-1494526585095-c41746248156?w=800&q=80',
        alt: 'Bethel Student Lodge common area for students',
      },
      {
        id: 'h4p3',
        src: 'https://images.unsplash.com/photo-1535920527009-9d7b517ed4a4?w=800&q=80',
        alt: 'Bethel Student Lodge entrance and security gate',
      },
    ],
    houseRules:
      'No visitors after 10pm. Keep shared kitchens tidy. Quiet hours begin at 10pm. Report any maintenance issues immediately.',
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=0.3495,32.9070',
    gpsPin: '0.3495, 32.9070',
    phone: '+256700000004',
    whatsapp: '256700000004',
    subscription_status: 'active',
    trial_start_date: '2024-12-01',
    subscription_expiry_date: '2026-12-01',
    pipeline_status: 'owner_contacted',
    is_boosted: false,
  },
  {
    id: 'h5',
    name: 'Zion View Hostel',
    price_min: 250000,
    price_max: 400000,
    self_contained: true,
    distance_from_campus_minutes: 7,
    room_status: 'full',
    verified: true,
    safety: { fence: true, cctv: true, guard: true, gate_curfew: true, curfew_time: '10:00 PM' },
    img: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80',
    imgAlt: 'Premium self-contained hostel room with study area and good security near UCU campus',
    contact: '+256700000005',
    walkDistance: '7 min walk from UCU campus',
    priceLabel: 'UGX 250,000',
    priceRange: '– 400,000 / month',
    roomType: 'Self-contained',
    statusLabel: 'Full',
    mainImage: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=1200&q=80',
    photoGallery: [
      {
        id: 'h5p1',
        src: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80',
        alt: 'Zion View premium bedroom with desk and large windows',
      },
      {
        id: 'h5p2',
        src: 'https://images.unsplash.com/photo-1494526585095-c41746248156?w=800&q=80',
        alt: 'Zion View lounge area with seating and natural light',
      },
      {
        id: 'h5p3',
        src: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80',
        alt: 'Zion View secure lane entrance with plants',
      },
    ],
    houseRules:
      'Premium rooms may not be shared. No visitors after 10pm. Keep your private space clean. Observe quiet hours from 10pm.',
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=0.3453,32.9021',
    gpsPin: '0.3453, 32.9021',
    phone: '+256700000005',
    whatsapp: '256700000005',
    subscription_status: 'active',
    trial_start_date: '2024-09-01',
    subscription_expiry_date: '2026-09-01',
    pipeline_status: 'ready_for_listing',
    is_boosted: true,
  },
  {
    id: 'h6',
    name: 'Maranatha Hostel',
    price_min: 130000,
    price_max: 200000,
    self_contained: false,
    distance_from_campus_minutes: 6,
    room_status: 'available',
    verified: true,
    safety: { fence: true, cctv: true, guard: false, gate_curfew: true, curfew_time: '10:00 PM' },
    img: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=80',
    imgAlt: 'Well-maintained shared hostel with CCTV security and fenced compound near UCU Mukono',
    contact: '+256700000006',
    walkDistance: '6 min walk from UCU campus',
    priceLabel: 'UGX 130,000',
    priceRange: '– 200,000 / month',
    roomType: 'Shared',
    statusLabel: 'Rooms Available',
    mainImage: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=1200&q=80',
    photoGallery: [
      {
        id: 'h6p1',
        src: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=80',
        alt: 'Maranatha Hostel common room with comfortable seating',
      },
      {
        id: 'h6p2',
        src: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800&q=80',
        alt: 'Maranatha Hostel study area and bunk beds',
      },
      {
        id: 'h6p3',
        src: 'https://images.unsplash.com/photo-1494526585095-c41746248156?w=800&q=80',
        alt: 'Maranatha Hostel security gate and fenced perimeter',
      },
    ],
    houseRules:
      'No visitors after 10pm. Keep shared spaces clean. No cooking in rooms. Quiet hours are from 10pm–6am.',
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=0.3472,32.9035',
    gpsPin: '0.3472, 32.9035',
    phone: '+256700000006',
    whatsapp: '256700000006',
    subscription_status: 'active',
    trial_start_date: '2025-01-15',
    subscription_expiry_date: '2026-01-15',
    pipeline_status: 'prospective',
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
