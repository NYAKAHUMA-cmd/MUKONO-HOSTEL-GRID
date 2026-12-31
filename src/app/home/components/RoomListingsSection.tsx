"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import AppImage from '../../../components/ui/AppImage';
import Icon from '../../../components/ui/AppIcon';
import Link from 'next/link';
import { sortHostelsByBoost, type HostelData } from '../../../lib/hostelData';

type RoomStatus = 'available' | 'soon_available' | 'full';
type FilterType = 'All' | 'Self-Contained' | 'Shared' | 'Available' | 'Near Campus';

const filters: FilterType[] = ['All', 'Self-Contained', 'Shared', 'Available', 'Near Campus'];

const statusConfig: Record<RoomStatus, { label: string; className: string }> = {
  available: { label: 'Rooms Available', className: 'badge-available' },
  soon_available: { label: 'Coming Soon', className: 'badge-soon' },
  full: { label: 'Full', className: 'badge-full' },
};

const defaultSafety: HostelData['safety'] = {
  fence: false,
  cctv: false,
  guard: false,
  gate_curfew: false,
  curfew_time: 'No curfew',
};

function normalizeHostel(hostel: HostelData): HostelData {
  return {
    ...hostel,
    img: hostel.img || '/assets/images/no_image.png',
    imgAlt: hostel.imgAlt || hostel.name || 'Hostel image',
    distance_from_campus_minutes: typeof hostel.distance_from_campus_minutes === 'number' ? hostel.distance_from_campus_minutes : 0,
    price_min: typeof hostel.price_min === 'number' ? hostel.price_min : 0,
    price_max: typeof hostel.price_max === 'number' ? hostel.price_max : 0,
    self_contained: !!hostel.self_contained,
    room_status: ['available', 'soon_available', 'full'].includes(hostel.room_status) ? hostel.room_status : 'available',
    subscription_status: hostel.subscription_status || 'trial',
    safety: { ...defaultSafety, ...(hostel.safety ?? {}) },
    walkDistance: hostel.walkDistance || 'Distance unavailable',
    statusLabel: hostel.statusLabel || (hostel.room_status === 'available' ? 'Rooms Available' : hostel.room_status === 'soon_available' ? 'Coming Soon' : 'Full'),
    is_boosted: typeof hostel.is_boosted === 'boolean' ? hostel.is_boosted : false,
  };
}

function formatPrice(n: number): string {
  return n.toLocaleString('en-UG');
}

const HostelListingsSection: React.FC = () => {
  const searchParams = useSearchParams();
  const [hostels, setHostels] = useState<HostelData[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>('All');
  const sectionRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [priceMax, setPriceMax] = useState<number | null>(null);
  const [selfContainedOnly, setSelfContainedOnly] = useState(false);
  const [distanceMax, setDistanceMax] = useState<number | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!searchParams) return;
    const filter = searchParams.get('filter') as FilterType | null;
    if (filter && filters.includes(filter)) {
      setActiveFilter(filter);
    } else {
      setActiveFilter('All');
    }

    const price = Number(searchParams.get('priceMax'));
    setPriceMax(Number.isFinite(price) && price > 0 ? price : null);

    const distance = Number(searchParams.get('distanceMax'));
    setDistanceMax(Number.isFinite(distance) && distance > 0 ? distance : null);

    setSelfContainedOnly(searchParams.get('selfContained') === 'true');
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;

    async function loadHostels() {
      try {
        setLoading(true);
        setError('');
        const response = await fetch('/api/hostels', { cache: 'no-store' });
        if (!response.ok) {
          throw new Error('Unable to load hostels.');
        }
        const nextHostels = (await response.json()) as HostelData[];
        if (!cancelled) {
          setHostels(nextHostels);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load hostels.');
          setHostels([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadHostels();

    return () => {
      cancelled = true;
    };
  }, []);

  const normalizedHostels = hostels.map((hostel) => normalizeHostel(hostel));
  const visibleHostels = normalizedHostels.filter((h: HostelData) => h.subscription_status !== 'lapsed');

  const filtered = visibleHostels.filter((h: HostelData) => {
    if (priceMax !== null && h.price_min > priceMax) return false;
    if (distanceMax !== null && h.distance_from_campus_minutes > distanceMax) return false;
    if (selfContainedOnly && !h.self_contained) return false;

    if (activeFilter === 'All') return true;
    if (activeFilter === 'Self-Contained') return h.self_contained;
    if (activeFilter === 'Shared') return !h.self_contained;
    if (activeFilter === 'Available') return h.room_status === 'available';
    if (activeFilter === 'Near Campus') return h.distance_from_campus_minutes <= 7;
    return true;
  });

  const sortedHostels = sortHostelsByBoost(filtered);

  return (
    <section id="listings" ref={sectionRef} className="py-24 bg-cream relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        {/* Header */}
        <div className={`flex flex-col md:flex-row justify-between items-end mb-12 gap-6 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <div>
            <span className="text-ochre text-2xs uppercase tracking-widest2 font-bold mb-3 block">
              Verified Listings
            </span>
            <h2 className="font-display font-light text-navy leading-tight" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)' }}>
              Hostels near{' '}
              <span className="italic">UCU campus.</span>
            </h2>
            <p className="text-graphite text-sm mt-2 max-w-md">
              Names, locations and walking distances come from OpenStreetMap. Photos mix real Mukono and UCU scenes with representative interiors.
            </p>
          </div>

          {/* Filter tabs */}
          <div className="flex items-center gap-2 flex-wrap">
            {filters.map((f) => (
              <Link
                key={f}
                href={f === 'All' ? '/home#listings' : `/home?filter=${encodeURIComponent(f)}#listings`}
                className={`filter-tab px-4 py-2 rounded-full text-xs font-bold tracking-wide transition-all ${
                  activeFilter === f
                    ? 'bg-navy text-white shadow-navy-sm'
                    : 'bg-white border border-navy/10 text-graphite hover:text-navy hover:border-navy/30'
                }`}
              >
                {f}
              </Link>
            ))}
          </div>
        </div>

        {(priceMax !== null || distanceMax !== null || selfContainedOnly) && !loading ? (
          <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-navy/10 bg-white px-4 py-3 text-sm text-graphite">
            <span>
              <strong className="text-navy">{sortedHostels.length}</strong>
              {sortedHostels.length === 1 ? ' hostel matches' : ' hostels match'}
              {priceMax !== null ? `, up to UGX ${priceMax.toLocaleString('en-UG')}` : ''}
              {distanceMax !== null ? `, within ${distanceMax} min` : ''}
              {selfContainedOnly ? ', self-contained only' : ''}
            </span>
            <Link href="/home#listings" className="ml-auto rounded-full border border-navy/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-navy hover:bg-cream">
              Clear filters
            </Link>
          </div>
        ) : null}

        {loading ? (
          <div className="py-16 text-center text-graphite">Loading hostels...</div>
        ) : error ? (
          <div className="py-16 text-center text-red-600">{error}</div>
        ) : sortedHostels.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-navy font-semibold">No hostels match those filters.</p>
            <Link href="/home#listings" className="mt-3 inline-block text-sm font-bold text-ochre">Clear filters</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
            {sortedHostels.map((hostel, i) => {
            const status = statusConfig[hostel.room_status];
            return (
              <div
                key={hostel.id}
                className={`hostel-card group cursor-pointer bg-white rounded-3xl overflow-hidden shadow-navy-sm border border-navy/5 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
                style={{ transitionDelay: `${i * 100 + 200}ms` }}
              >
                {/* Image */}
                <Link
                  href={`/hostel/${hostel.id}`}
                  aria-label={`View ${hostel.name} details`}
                  className="relative block aspect-[4/3] overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                >
                  <AppImage
                    src={hostel.img}
                    alt={hostel.imgAlt}
                    fill
                    className="card-img object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/50 via-transparent to-transparent opacity-70" />

                  {/* Verified badge */}
                  {hostel.verified && (
                    <div className="absolute top-3 left-3">
                      <span className="verified-badge">
                        <Icon name="ShieldCheckIcon" size={10} />
                        Verified
                      </span>
                    </div>
                  )}

                  {/* Distance */}
                  <div className="absolute top-3 right-3">
                    <div className="glass-cream px-3 py-1.5 rounded-full flex items-center gap-1.5">
                      <Icon name="MapPinIcon" size={11} className="text-navy" />
                      <span className="text-navy text-2xs font-bold">{hostel.distance_from_campus_minutes} min walk</span>
                    </div>
                  </div>

                  {/* View details reveal */}
                  <div className="absolute bottom-3 right-3 price-reveal">
                    <div className="bg-navy text-cream px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-navy-md">
                      View Details
                      <Icon name="ArrowRightIcon" size={10} />
                    </div>
                  </div>
                </Link>

                {/* Info */}
                <Link href={`/hostel/${hostel.id}`} className="block p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-display font-light text-navy text-lg leading-tight flex-1 mr-2">
                      {hostel.name}
                    </h3>
                    <div className="text-right shrink-0">
                      <div className="text-navy font-bold text-sm">
                        {formatPrice(hostel.price_min)}
                      </div>
                      <div className="text-graphite-faint text-2xs">UGX/mo</div>
                    </div>
                  </div>

                  {/* Room type */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-graphite-faint text-xs uppercase tracking-widest font-medium">
                      {hostel.self_contained ? 'Self-Contained' : 'Shared Facilities'}
                    </span>
                  </div>

                  {/* Status + safety row */}
                  <div className="flex items-center justify-between">
                    <span className={`text-2xs font-bold px-3 py-1 rounded-full ${status.className}`}>
                      {status.label}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {(() => {
                        const safety = hostel.safety ?? defaultSafety;
                        return (
                          <>
                            {safety.fence && (
                              <div title="Fenced compound" className="w-6 h-6 rounded-full bg-teal/10 flex items-center justify-center">
                                <Icon name="HomeIcon" size={11} className="text-teal" />
                              </div>
                            )}
                            {safety.cctv && (
                              <div title="CCTV" className="w-6 h-6 rounded-full bg-teal/10 flex items-center justify-center">
                                <Icon name="VideoCameraIcon" size={11} className="text-teal" />
                              </div>
                            )}
                            {safety.guard && (
                              <div title="Security guard" className="w-6 h-6 rounded-full bg-teal/10 flex items-center justify-center">
                                <Icon name="ShieldCheckIcon" size={11} className="text-teal" />
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </Link>
              </div>
            );
            })}
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-20">
            <Icon name="MagnifyingGlassIcon" size={40} className="text-graphite-faint mx-auto mb-4" />
            <p className="text-graphite font-medium">No hostels match your filters.</p>
            <button
              onClick={() => setActiveFilter('All')}
              className="mt-4 text-ochre text-sm font-bold hover:underline"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default HostelListingsSection;