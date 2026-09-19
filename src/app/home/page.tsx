import React, { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import HeroSection from './components/HeroSection';
import RoomListingsSection from './components/RoomListingsSection';
import HowItWorksSection from './components/HowItWorksSection';
import Footer from '../../components/Footer';

export default function HomePage() {
  return (
    <>
      <header id="top" className="sticky top-0 z-50 bg-navy/90 backdrop-blur-xl border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/home" className="flex items-center gap-3">
            <Image
              src="/assets/images/mukono_hostel_grid_logo-1785679278774.png"
              alt="Mukono Hostel Grid logo"
              width={36}
              height={36}
              className="object-contain"
              style={{ width: 'auto', height: 'auto' }}
            />
            <div className="hidden sm:block">
              <div className="font-display text-white text-sm font-bold">Mukono Hostel Grid</div>
              <p className="text-white/60 text-xs">Find it. Trust it. Get there.</p>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.24em] text-white transition hover:bg-white/20"
              style={{ fontFamily: '"Times New Roman", Times, serif' }}
            >
              Admin Login
            </Link>
            <Link
              href="/home"
              className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.24em] text-white transition hover:bg-white/20"
              style={{ fontFamily: '"Times New Roman", Times, serif' }}
            >
              Find a Room
            </Link>
            <Link
              href="#top"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition hover:bg-white/15"
            >
              <span className="sr-only">Back to top</span>
              <span className="text-base font-bold">≡</span>
            </Link>
          </div>
        </div>
      </header>

      <main>
        <HeroSection />
        <Suspense fallback={<div className="py-24 text-center text-graphite">Loading hostels...</div>}>
          <RoomListingsSection />
        </Suspense>
        <HowItWorksSection />
      </main>

      <Footer />
    </>
  );
}
