"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '../../../components/ui/AppIcon';
import AppImage from '../../../components/ui/AppImage';

interface SearchFilters {
  priceMax: string;
  roomType: 'any' | 'self' | 'shared';
  distanceMax: string;
}

const HeroSection: React.FC = () => {
  const [filters, setFilters] = useState<SearchFilters>({
    priceMax: '',
    roomType: 'any',
    distanceMax: '',
  });
  const router = useRouter();

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (filters.priceMax) params.set('priceMax', filters.priceMax);
    if (filters.roomType === 'self') params.set('selfContained', 'true');
    if (filters.roomType === 'shared') params.set('filter', 'Shared');
    if (filters.distanceMax) params.set('distanceMax', filters.distanceMax);

    const url = `/home${params.toString() ? `?${params.toString()}` : ''}#listings`;
    router.push(url);

    const el = document.getElementById('listings');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative w-full overflow-hidden" style={{ minHeight: '100vh' }}>
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <AppImage
          src="https://upload.wikimedia.org/wikipedia/commons/4/4c/Mukono_Intersection.jpg"
          alt="Mukono town centre, the intersection students pass on the way to Uganda Christian University"
          fill
          className="object-cover object-center"
          priority
        />
        <div className="absolute inset-0 hero-mask" />
        <div className="absolute inset-0 noise-overlay pointer-events-none" />
      </div>

      {/* UCU location badge */}
      <div className="absolute top-28 right-6 z-20 hidden md:block">
        <div className="glass-cream rounded-2xl px-4 py-3 flex items-center gap-3 shadow-navy-md">
          <div className="w-8 h-8 rounded-full bg-teal flex items-center justify-center flex-shrink-0">
            <Icon name="MapPinIcon" size={16} className="text-white" />
          </div>
          <div>
            <div className="text-navy font-bold text-xs">UCU Campus</div>
            <div className="text-graphite text-2xs">Mukono, Uganda</div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-20 flex flex-col justify-end min-h-screen pb-24 pt-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full">

          {/* Headline */}
          <div className="stat-reveal max-w-3xl mb-8">
            <div className="inline-flex items-center gap-2 bg-teal/20 border border-teal/30 rounded-full px-4 py-1.5 mb-5">
              <div className="w-2 h-2 rounded-full bg-teal animate-ping-slow" />
              <span className="text-teal-light text-xs font-bold uppercase tracking-wider">Verified Hostels Near UCU</span>
            </div>
            <h1
              className="font-display font-light text-white leading-tight mb-4"
              style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)' }}
            >
              Find your room.{' '}
              <span className="italic text-ochre-gradient text-ochre">Trust the listing.</span>
              <br />
              Get there safely.
            </h1>
            <p className="text-white/65 font-sans font-light leading-relaxed max-w-xl" style={{ fontSize: 'clamp(0.9rem, 1.5vw, 1.05rem)' }}>
              Every hostel visited and verified. Real photos, real prices, real GPS directions — no brokers, no guesswork.
            </p>
          </div>

          {/* Search / Filter bar */}
          <div className="glass-cream rounded-3xl shadow-navy-lg max-w-2xl stat-reveal-2 bg-white/90 backdrop-blur-xl">
            <div className="flex flex-col md:flex-row items-stretch divide-y md:divide-y-0 md:divide-x divide-navy/8">
              {/* Price */}
              <div className="flex-1 px-5 py-4 hover:bg-white/50 rounded-t-3xl md:rounded-l-3xl md:rounded-t-none transition-colors">
                <label className="block text-2xs uppercase tracking-widest2 font-bold text-navy mb-1.5">
                  Max Price (UGX)
                </label>
                <select
                  value={filters.priceMax}
                  onChange={(e) => setFilters((f) => ({ ...f, priceMax: e.target.value }))}
                  className="w-full bg-transparent border-none outline-none text-navy text-sm font-medium font-sans appearance-none cursor-pointer"
                  aria-label="Select maximum price"
                >
                  <option value="" className="text-amber-500" style={{ color: '#d4af37' }}>
                    Any price
                  </option>
                  <option value="200000">Up to 200,000</option>
                  <option value="350000">Up to 350,000</option>
                  <option value="500000">Up to 500,000</option>
                  <option value="750000">Up to 750,000</option>
                </select>
              </div>

              {/* Self-contained */}
              <div className="flex-1 px-5 py-4 hover:bg-white/70 transition-colors">
                <label className="block text-2xs uppercase tracking-widest2 font-bold text-navy mb-1.5">
                  Room Type
                </label>
                <select
                  value={filters.roomType}
                  onChange={(e) => setFilters((f) => ({ ...f, roomType: e.target.value as SearchFilters['roomType'] }))}
                  className="w-full bg-transparent border-none outline-none text-navy text-sm font-medium font-sans appearance-none cursor-pointer"
                  aria-label="Select room type"
                >
                  <option value="any" className="text-amber-500" style={{ color: '#d4af37' }}>
                    Any type
                  </option>
                  <option value="self">Self-contained</option>
                  <option value="shared">Shared facilities</option>
                </select>
              </div>

              {/* Distance */}
              <div className="flex-1 px-5 py-4 hover:bg-white/70 transition-colors">
                <label className="block text-2xs uppercase tracking-widest2 font-bold text-navy mb-1.5">
                  Distance from UCU
                </label>
                <select
                  value={filters.distanceMax}
                  onChange={(e) => setFilters((f) => ({ ...f, distanceMax: e.target.value }))}
                  className="w-full bg-transparent border-none outline-none text-navy text-sm font-medium font-sans appearance-none cursor-pointer"
                  aria-label="Select max walking distance"
                >
                  <option value="" className="text-amber-500" style={{ color: '#d4af37' }}>
                    Any distance
                  </option>
                  <option value="5">Within 5 min walk</option>
                  <option value="10">Within 10 min walk</option>
                  <option value="20">Within 20 min walk</option>
                </select>
              </div>

              {/* Search Button */}
              <div className="px-4 py-3 flex items-center">
                <button
                  onClick={handleSearch}
                  className="w-full md:w-auto bg-navy hover:bg-navy-mid text-white px-6 py-3.5 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all duration-300 flex items-center gap-2 shadow-navy-sm hover:shadow-navy-md group"
                  aria-label="Search hostels"
                >
                  <Icon name="MagnifyingGlassIcon" size={16} />
                  <span>Search</span>
                  <Icon name="ArrowRightIcon" size={14} className="group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap items-center gap-6 mt-6 stat-reveal-2" style={{ animationDelay: '1.4s' }}>
            {[
              { icon: 'ShieldCheckIcon', text: 'Visited & Verified' },
              { icon: 'MapPinIcon', text: 'GPS directions included' },
              { icon: 'UserGroupIcon', text: 'No account needed' },
            ].map((badge) => (
              <div key={badge.text} className="flex items-center gap-2">
                <Icon name={badge.icon as any} size={14} className="text-ochre" />
                <span className="text-white/60 text-xs font-medium">{badge.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-10 right-8 z-20 flex flex-col items-center gap-2 animate-float-slow">
        <div className="w-px h-10 bg-gradient-to-b from-transparent to-ochre/60" />
        <Icon name="ChevronDownIcon" size={14} className="text-ochre/60" />
      </div>
    </section>
  );
};

export default HeroSection;