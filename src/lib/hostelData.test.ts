import { describe, expect, it } from 'vitest';
import {
  mapHostelInputToSupabaseRecord,
  normalizeHostelRecord,
  sortHostelsByBoost,
  type HostelData,
} from './hostelData';

function makeHostel(overrides: Partial<HostelData> = {}): HostelData {
  return {
    ...normalizeHostelRecord({ id: 'h1', name: 'Alpha Hostel' }),
    ...overrides,
  };
}

describe('normalizeHostelRecord', () => {
  it('fills a safe default for every absent field', () => {
    const result = normalizeHostelRecord({});

    expect(result.id).toBe('');
    expect(result.name).toBe('');
    expect(result.price_min).toBe(0);
    expect(result.price_max).toBe(0);
    expect(result.distance_from_campus_minutes).toBe(0);
    expect(result.verified).toBe(false);
    expect(result.is_boosted).toBe(false);
    expect(result.room_status).toBe('available');
    expect(result.subscription_status).toBe('trial');
    expect(result.pipeline_status).toBe('prospective');
    expect(result.photoGallery).toEqual([]);
    expect(result.gpsPin).toBe('');
  });

  it('keeps valid values instead of overwriting them', () => {
    const result = normalizeHostelRecord({
      id: 'h9',
      name: 'Beta Hostel',
      price_min: 250000,
      price_max: 400000,
      verified: true,
      is_boosted: true,
      room_status: 'full',
      subscription_status: 'active',
      pipeline_status: 'ready_for_listing',
    });

    expect(result.id).toBe('h9');
    expect(result.price_min).toBe(250000);
    expect(result.verified).toBe(true);
    expect(result.is_boosted).toBe(true);
    expect(result.room_status).toBe('full');
    expect(result.subscription_status).toBe('active');
    expect(result.pipeline_status).toBe('ready_for_listing');
  });

  it('falls back when an enum column holds an unknown value', () => {
    const result = normalizeHostelRecord({
      room_status: 'gone',
      subscription_status: 'cancelled',
      pipeline_status: 'unknown',
    });

    expect(result.room_status).toBe('available');
    expect(result.subscription_status).toBe('trial');
    expect(result.pipeline_status).toBe('prospective');
  });

  it('coerces a numeric string price rather than dropping it', () => {
    expect(normalizeHostelRecord({ price_min: '150000' }).price_min).toBe(150000);
  });

  it('builds a photo gallery from a photos array', () => {
    const result = normalizeHostelRecord({ id: 'h3', photos: ['a.jpg', 'b.jpg'] });

    expect(result.photoGallery).toEqual([
      { id: 'h3-p1', src: 'a.jpg', alt: '' },
      { id: 'h3-p2', src: 'b.jpg', alt: '' },
    ]);
  });

  it('ignores non-string photo entries', () => {
    const result = normalizeHostelRecord({ photos: ['a.jpg', 42, null] });

    expect(result.photoGallery.map((photo) => photo.src)).toEqual(['a.jpg']);
  });

  it('derives a GPS pin from latitude and longitude', () => {
    expect(normalizeHostelRecord({ latitude: 0.35, longitude: 32.75 }).gpsPin).toBe('0.35,32.75');
  });

  it('prefers an explicit gpsPin over coordinates', () => {
    expect(normalizeHostelRecord({ gpsPin: '0.1,32.1', latitude: 9, longitude: 9 }).gpsPin).toBe('0.1,32.1');
  });

  it('reads safety flags from flat columns and defaults the rest', () => {
    const result = normalizeHostelRecord({ fence: true, cctv: 'yes' });

    expect(result.safety.fence).toBe(true);
    expect(result.safety.cctv).toBe(false);
    expect(result.safety.curfew_time).toBe('No curfew');
  });
});

describe('mapHostelInputToSupabaseRecord', () => {
  it('passes through well-typed input and drops unknown keys', () => {
    const record = mapHostelInputToSupabaseRecord({ name: 'Gamma', price_min: 90000, nonsense: 'x' });

    expect(record.name).toBe('Gamma');
    expect(record.price_min).toBe(90000);
    expect(record).not.toHaveProperty('nonsense');
  });

  it('leaves a wrongly-typed field undefined for the database to default', () => {
    expect(mapHostelInputToSupabaseRecord({ name: 123 }).name).toBeUndefined();
  });

  it('coerces numeric strings for price and distance', () => {
    const record = mapHostelInputToSupabaseRecord({
      price_max: '300000',
      distance_from_campus_minutes: '7',
    });

    expect(record.price_max).toBe(300000);
    expect(record.distance_from_campus_minutes).toBe(7);
  });

  it('hoists safety flags out of the nested object', () => {
    const record = mapHostelInputToSupabaseRecord({ safety: { fence: true, guard: false } });

    expect(record.fence).toBe(true);
    expect(record.guard).toBe(false);
  });

  it('keeps only string photo sources', () => {
    expect(mapHostelInputToSupabaseRecord({ photos: ['a.jpg', 7] }).photos).toEqual(['a.jpg']);
  });

  it('omits photos entirely when the list ends up empty', () => {
    expect(mapHostelInputToSupabaseRecord({ photos: [] }).photos).toBeUndefined();
  });
});

describe('sortHostelsByBoost', () => {
  it('puts boosted listings ahead of unboosted ones', () => {
    const sorted = sortHostelsByBoost([
      makeHostel({ id: 'plain', name: 'Plain', subscription_status: 'active' }),
      makeHostel({ id: 'boosted', name: 'Boosted', is_boosted: true, subscription_status: 'lapsed' }),
    ]);

    expect(sorted[0].id).toBe('boosted');
  });

  it('orders by subscription state within the same boost level', () => {
    const sorted = sortHostelsByBoost([
      makeHostel({ id: 'lapsed', name: 'Lapsed', subscription_status: 'lapsed' }),
      makeHostel({ id: 'trial', name: 'Trial', subscription_status: 'trial' }),
      makeHostel({ id: 'active', name: 'Active', subscription_status: 'active' }),
    ]);

    expect(sorted.map((hostel) => hostel.id)).toEqual(['active', 'trial', 'lapsed']);
  });

  it('breaks a tie on distance, then on name', () => {
    const sorted = sortHostelsByBoost([
      makeHostel({ id: 'far', name: 'Aaa', distance_from_campus_minutes: 20 }),
      makeHostel({ id: 'near', name: 'Zzz', distance_from_campus_minutes: 5 }),
      makeHostel({ id: 'nearer', name: 'Bbb', distance_from_campus_minutes: 5 }),
    ]);

    expect(sorted.map((hostel) => hostel.id)).toEqual(['nearer', 'near', 'far']);
  });

  it('does not mutate the input array', () => {
    const input = [
      makeHostel({ id: 'b', name: 'B' }),
      makeHostel({ id: 'a', name: 'A' }),
    ];
    const original = [...input];

    sortHostelsByBoost(input);

    expect(input).toEqual(original);
  });
});
