import { documents } from './dataStore';
import { hostelData, normalizeHostelRecord, type HostelData } from './hostelData';

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80';

async function loadList(): Promise<HostelData[]> {
  const stored = (await documents.hostels.read()) as HostelData[] | null;
  return stored && stored.length ? stored : hostelData.slice();
}

async function saveList(list: HostelData[]): Promise<void> {
  await documents.hostels.write(list);
}

function nextId(list: HostelData[]): string {
  const highest = list.reduce((max, hostel) => {
    const n = Number.parseInt(hostel.id.replace(/\D/g, ''), 10);
    return Number.isFinite(n) && n > max ? n : max;
  }, 0);
  return `h${highest + 1}`;
}

export async function listStoredHostels(includeLapsed = false): Promise<HostelData[]> {
  const list = await loadList();
  return includeLapsed ? list : list.filter((hostel) => hostel.subscription_status !== 'lapsed');
}

export async function createStoredHostel(input: Record<string, unknown>): Promise<HostelData> {
  const list = await loadList();
  const id = nextId(list);
  const base = normalizeHostelRecord({ ...input, id });
  const image = base.img || DEFAULT_IMAGE;

  const hostel: HostelData = {
    ...base,
    img: image,
    mainImage: image,
    priceLabel: `UGX ${base.price_min.toLocaleString()}`,
    priceRange: `– ${base.price_max.toLocaleString()} / month`,
    roomType: base.self_contained ? 'Self-contained' : 'Shared',
    statusLabel:
      base.room_status === 'available'
        ? 'Rooms Available'
        : base.room_status === 'soon_available'
          ? 'Coming Soon'
          : 'Full',
    photoGallery: [{ id: `${id}-p1`, src: image, alt: `${base.name} main room` }],
  };

  await saveList([...list, hostel]);
  return hostel;
}

export async function updateStoredHostel(id: string, patch: Record<string, unknown>): Promise<HostelData | null> {
  const list = await loadList();
  const index = list.findIndex((hostel) => hostel.id === id);
  if (index === -1) return null;

  const merged = normalizeHostelRecord({
    ...list[index],
    ...patch,
    id,
    safety: { ...list[index].safety, ...((patch.safety as Record<string, unknown>) ?? {}) },
  });

  list[index] = merged;
  await saveList(list);
  return merged;
}

export async function deleteStoredHostel(id: string): Promise<boolean> {
  const list = await loadList();
  const next = list.filter((hostel) => hostel.id !== id);
  if (next.length === list.length) return false;
  await saveList(next);
  return true;
}
