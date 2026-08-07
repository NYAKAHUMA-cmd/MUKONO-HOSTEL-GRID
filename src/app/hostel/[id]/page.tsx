import React from 'react';
import Link from 'next/link';
import AppImage from '../../../components/ui/AppImage';
import Icon from '../../../components/ui/AppIcon';
import Footer from '../../../components/Footer';
import { getHostelById, type HostelData } from '../../../lib/hostelData';
import HostelReportForm from './HostelReportForm';
import HostelInterestForm from './HostelInterestForm';
import { HostelGalleryThumbnails } from '../../../components/HostelGallery';
import { notFound } from 'next/navigation';

async function fetchHostelById(id: string): Promise<HostelData | null> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://127.0.0.1:4028');

  try {
    const response = await fetch(`${baseUrl}/api/hostels/${id}`, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error('Hostel not found');
    }
    return (await response.json()) as HostelData;
  } catch {
    return getHostelById(id);
  }
}

const defaultSafety = {
  fence: false,
  cctv: false,
  guard: false,
  gate_curfew: false,
  curfew_time: 'No curfew',
};

export default async function HostelDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const hostel = await fetchHostelById(id);

  if (!hostel) {
    notFound();
  }

  const safety = { ...defaultSafety, ...(hostel.safety ?? {}) };
  const mainImage = hostel.mainImage || hostel.img || '/assets/images/no_image.png';
  const galleryPhotos = Array.isArray(hostel.photoGallery) ? hostel.photoGallery : [];
  const statusLabel = hostel.statusLabel || (hostel.room_status === 'available' ? 'Rooms Available' : hostel.room_status === 'soon_available' ? 'Coming Soon' : 'Full');
  const priceLabel = hostel.priceLabel || (typeof hostel.price_min === 'number' ? `UGX ${hostel.price_min.toLocaleString()}` : 'Price unavailable');
  const priceRange = hostel.priceRange || (typeof hostel.price_min === 'number' && typeof hostel.price_max === 'number' ? `– ${hostel.price_min.toLocaleString()} / ${hostel.price_max.toLocaleString()}` : 'Price range unavailable');
  const roomType = hostel.roomType || (hostel.self_contained ? 'Self-contained' : 'Shared facilities');
  const houseRules = hostel.houseRules || 'No house rules provided.';
  const walkDistance = hostel.walkDistance || 'Distance unavailable';
  const mapsUrl = hostel.mapsUrl || '#';
  const gpsPin = hostel.gpsPin || 'Unknown';
  const phone = hostel.phone || 'Not available';
  const whatsapp = hostel.whatsapp || '';

  return (
    <main className="min-h-screen bg-cream text-navy">
      <div className="border-b border-navy/10 bg-white/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/home" className="inline-flex items-center gap-3 text-sm font-medium text-navy">
            <span className="rounded-full bg-navy/5 p-2 text-navy">
              <Icon name="ArrowLeftIcon" size={18} />
            </span>
            Back to listings
          </Link>
          <div className="flex items-center gap-3 text-sm text-graphite">
            <span>Find a Room</span>
            <span className="text-graphite/50">•</span>
            <span>Hostel Details</span>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.45fr_0.95fr]">
        <div className="space-y-6">
          <section className="overflow-hidden rounded-[2rem] bg-white shadow-navy-sm border border-navy/10">
            <div className="relative aspect-[4/3]">
              <AppImage src={mainImage} alt={hostel.name || 'Hostel image'} fill className="object-cover" />
            </div>
            <div className="space-y-4 p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-teal/10 px-3 py-2 text-xs font-bold uppercase tracking-[0.24em] text-teal">
                    <Icon name="ShieldCheckIcon" size={12} /> Visited & Verified
                  </span>
                  <div className="text-xs uppercase tracking-[0.24em] text-graphite/80">{statusLabel}</div>
                </div>
                <div className="flex items-center gap-2">
                  <HostelGalleryThumbnails hostelId={hostel.id} fallbackPhotos={galleryPhotos} />
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-[2rem] bg-white p-8 shadow-navy-sm border border-navy/10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <h1 className="text-4xl font-display font-light leading-tight text-navy">{hostel.name}</h1>
                <p className="mt-3 text-sm text-graphite">{walkDistance}</p>
              </div>

              <div className="space-y-3 text-right">
                <div className="text-3xl font-bold text-navy">{priceLabel}</div>
                <div className="text-sm text-graphite">{priceRange}</div>
                <div className="inline-flex rounded-full bg-cream px-4 py-2 text-xs font-bold uppercase tracking-[0.24em] text-navy">
                  {roomType}
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-8">
              <div>
                <div className="mb-4 flex items-center gap-3">
                  <span className="rounded-3xl bg-navy/5 p-3 text-navy">
                    <Icon name="ShieldCheckIcon" size={18} />
                  </span>
                  <div>
                    <h2 className="text-xl font-semibold text-navy">Safety Features</h2>
                    <p className="text-sm text-graphite">Safety and security for students are displayed clearly here.</p>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { label: 'Fenced compound', icon: 'HomeIcon', enabled: safety.fence },
                    { label: 'CCTV surveillance', icon: 'VideoCameraIcon', enabled: safety.cctv },
                    { label: 'Security guard', icon: 'ShieldCheckIcon', enabled: safety.guard },
                    { label: `Gate curfew (${safety.curfew_time})`, icon: 'ClockIcon', enabled: safety.gate_curfew },
                  ].map((feature) => (
                    <div key={feature.label} className="rounded-3xl border border-navy/10 bg-cream px-4 py-4">
                      <div className="flex items-center gap-3 text-sm font-semibold text-navy">
                        <Icon name={feature.icon as any} size={16} className="text-teal" />
                        <span>{feature.label}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-4 flex items-center gap-3">
                  <span className="rounded-3xl bg-navy/5 p-3 text-navy">
                    <Icon name="ClipboardDocumentListIcon" size={18} />
                  </span>
                  <div>
                    <h2 className="text-xl font-semibold text-navy">House Rules</h2>
                    <p className="text-sm text-graphite">Read the listing rules before you express interest.</p>
                  </div>
                </div>
                <p className="rounded-3xl bg-cream px-5 py-4 text-sm leading-7 text-graphite">{houseRules}</p>
              </div>

              <HostelReportForm hostelId={hostel.id} hostelName={hostel.name} />
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-[2rem] bg-white p-8 shadow-navy-sm border border-navy/10">
            <div className="mb-5 flex items-center gap-3">
              <span className="rounded-3xl bg-teal/10 p-3 text-teal">
                <Icon name="MapPinIcon" size={18} />
              </span>
              <div>
                <h2 className="text-lg font-semibold text-navy">Get Directions</h2>
                <p className="text-sm text-graphite">Opens Google Maps with live turn-by-turn directions.</p>
              </div>
            </div>
            <Link
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-3xl bg-navy px-4 py-3 text-sm font-bold text-white transition hover:bg-navy-mid"
            >
              <Icon name="ArrowTopRightOnSquareIcon" size={16} />
              Open in Google Maps
            </Link>
            <p className="mt-4 text-xs text-graphite/70">Exact GPS pin: {gpsPin}</p>
          </section>

          <section className="rounded-[2rem] bg-white p-8 shadow-navy-sm border border-navy/10">
            <HostelInterestForm hostelId={hostel.id} hostelName={hostel.name} />
          </section>

          <section className="rounded-[2rem] bg-white p-8 shadow-navy-sm border border-navy/10">
            <div className="mb-5 flex items-center gap-3">
              <span className="rounded-3xl bg-navy/5 p-3 text-navy">
                <Icon name="PhoneArrowUpRightIcon" size={18} />
              </span>
              <div>
                <h2 className="text-lg font-semibold text-navy">Contact Hostel</h2>
                <p className="text-sm text-graphite">Call or message the hostel directly.</p>
              </div>
            </div>
            <div className="space-y-3 text-sm">
              <Link href={`tel:${phone}`} className="flex items-center gap-3 rounded-3xl border border-navy/10 bg-cream px-4 py-3 text-navy transition hover:bg-cream-dark">
                <Icon name="PhoneIcon" size={16} />
                {phone}
              </Link>
              <Link
                href={`https://wa.me/${whatsapp}?text=Hi, I found your hostel on Mukono Hostel Grid and I'm interested in a room.`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-3xl border border-navy/10 bg-emerald-50 px-4 py-3 text-emerald-700 transition hover:bg-emerald-100"
              >
                <Icon name="ChatBubbleLeftRightIcon" size={16} />
                WhatsApp
              </Link>
            </div>
          </section>
        </aside>
      </div>

      <Footer />
    </main>
  );
}
