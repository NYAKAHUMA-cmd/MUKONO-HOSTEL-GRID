"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Icon from '../../../components/ui/AppIcon';
import AdminGuard from '../../../components/AdminGuard';
import { signOutAdmin, getAdminAuth } from '../../../lib/adminAuth';
import { getHostelById, type HostelData } from '../../../lib/hostelData';
import {
  statusColors,
  type InterestRequest,
  type Photo,
  type RoomStatus,
  type SubscriptionStatus,
  type Tab,
} from './types';
import OverviewTab from './OverviewTab';
import InterestsTab from './InterestsTab';
import PhotosTab from './PhotosTab';
import EditTab from './EditTab';
import SubscriptionTab from './SubscriptionTab';
import { addMonths, formatDate, formatTime, validateImageFile } from '../../../lib/dashboardFormat';
import { uploadFileToCloudinary } from '../../../lib/cloudinary';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [hostel, setHostel] = useState<HostelData | null>(null);
  const [interests, setInterests] = useState<InterestRequest[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [photoAlt, setPhotoAlt] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [boostSaving, setBoostSaving] = useState(false);
  const [boostMessage, setBoostMessage] = useState('');

  const mapHostelGalleryToPhotos = (gallery: Array<{ id: string; src: string; alt: string }>) =>
    gallery.map((item, index) => ({
      id: item.id,
      url: item.src,
      alt: item.alt,
      sort_order: index + 1,
    }));

  const handleSelectedFile = (file: File | null) => {
    if (!file) {
      setSelectedFile(null);
      setUploadError('');
      return;
    }

    const validationError = validateImageFile(file);
    if (validationError) {
      setSelectedFile(null);
      setUploadError(validationError);
      return;
    }

    setSelectedFile(file);
    setUploadError('');
  };

  const loadInterests = async (hostelId: string) => {
    try {
      const response = await fetch(`/api/interests?hostel_id=${encodeURIComponent(hostelId)}`, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error('Unable to load interest requests');
      }
      const data = (await response.json()) as InterestRequest[];
      setInterests(Array.isArray(data) ? data : []);
    } catch (error) {
      console.warn('Unable to load interest requests', error);
      setInterests([]);
    }
  };

  useEffect(() => {
    const loadHostel = async () => {
      const auth = getAdminAuth();
      const preferredId = auth?.role === 'hostel_admin' ? auth.hostelId : undefined;

      try {
        const endpoint = preferredId ? `/api/hostels/${preferredId}` : '/api/hostels/all';
        const response = await fetch(endpoint, { cache: 'no-store' });
        if (!response.ok) {
          throw new Error('Unable to load hostel data');
        }

        const payload = await response.json();
        const currentHostel = Array.isArray(payload) ? payload[0] : (payload as HostelData);

        if (!currentHostel) {
          return;
        }

        setHostel(currentHostel);
        // Prefer a server-side photos array (Supabase) and fall back to the in-repo gallery.
        // Rows are normalised to photoGallery objects, so accept either a bare string or an object.
        const serverPhotos: unknown[] = (currentHostel as { photos?: unknown[] }).photos ?? currentHostel.photoGallery ?? [];
        const gallery = serverPhotos
          .map((item, idx) => {
            const src = typeof item === 'string' ? item : (item as { src?: string })?.src;
            if (!src) return null;
            const alt = typeof item === 'string' ? '' : ((item as { alt?: string })?.alt ?? '');
            return { id: `${currentHostel.id}-p${idx + 1}`, src, alt };
          })
          .filter((item): item is { id: string; src: string; alt: string } => item !== null);

        setPhotos(mapHostelGalleryToPhotos(gallery));

        await loadInterests(currentHostel.id);
      } catch (error) {
        const fallbackHostel = getHostelById(preferredId ?? 'h1');
        if (fallbackHostel) {
          setHostel(fallbackHostel);
          setPhotos(mapHostelGalleryToPhotos(fallbackHostel.photoGallery));
          await loadInterests(fallbackHostel.id);
        }
        console.warn('Unable to load hostel from API', error);
      }
    };

    loadHostel();
  }, []);

  useEffect(() => {
    if (!hostel || activeTab !== 'interests') return;
    const interval = setInterval(() => {
      loadInterests(hostel.id);
    }, 15000);

    return () => clearInterval(interval);
  }, [hostel, activeTab]);

  if (!hostel) {
    return null;
  }

  const handleSignOut = () => {
    signOutAdmin();
    router.replace('/admin/login');
  };

  const newInterestCount = interests.filter((i) => i.status === 'new').length;

  const statusColors: Record<SubscriptionStatus, string> = {
    trial: 'bg-ochre/15 text-ochre border-ochre/30',
    active: 'bg-teal/15 text-teal border-teal/30',
    lapsed: 'bg-red-50 text-red-600 border-red-200',
  };

  const roomStatusOptions: { value: RoomStatus; label: string }[] = [
    { value: 'available', label: 'Available' },
    { value: 'soon_available', label: 'Soon Available' },
    { value: 'full', label: 'Full' },
  ];

  const handleSaveListing = async () => {
    if (!hostel) return;

    setSaving(true);
    setSaveError('');
    try {
      const response = await fetch(`/api/hostels/${hostel.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...hostel,
          photoGallery: hostel.photoGallery ?? [],
        }),
      });

      if (!response.ok) {
        throw new Error('Unable to save listing');
      }

      const updatedHostel = (await response.json()) as HostelData;
      setHostel(updatedHostel);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Unable to save listing.');
    } finally {
      setSaving(false);
    }
  };

  const handleAcknowledge = async (id: string) => {
    try {
      const response = await fetch(`/api/interests/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'acknowledged' }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || 'Unable to acknowledge request');
      }

      setInterests((prev) => prev.map((i) => (i.id === id ? payload : i)));
    } catch (error) {
      console.warn('Unable to acknowledge interest request', error);
    }
  };

  const handleRefreshInterests = async () => {
    if (!hostel) return;
    await loadInterests(hostel.id);
  };

  const handleRenew = async () => {
    if (!hostel) return;

    setSaving(true);
    try {
      const nextExpiry = addMonths(new Date().toISOString().split('T')[0], 4);
      const response = await fetch(`/api/hostels/${hostel.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...hostel,
          subscription_status: 'active',
          subscription_expiry_date: nextExpiry,
          photoGallery: hostel.photoGallery ?? [],
        }),
      });

      if (!response.ok) {
        throw new Error('Unable to renew subscription');
      }

      const updatedHostel = (await response.json()) as HostelData;
      setHostel(updatedHostel);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Unable to renew subscription.');
    } finally {
      setSaving(false);
    }
  };

  // Toggle premium placement for this hostel.
  // NOTE: Payment gating for premium placement is NOT implemented yet — this is a direct toggle.
  const handleBoostToggle = async () => {
    if (!hostel) return;

    const newValue = !hostel.is_boosted;
    setBoostSaving(true);
    setBoostMessage('');

    try {
      const response = await fetch(`/api/hostels/${encodeURIComponent(hostel.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_boosted: newValue }),
      });

      if (!response.ok) {
        const json = await response.json().catch(() => ({}));
        throw new Error(json?.error || 'Unable to update premium placement');
      }

      const updated = (await response.json()) as HostelData;
      setHostel(updated);
      setBoostMessage(updated.is_boosted ? 'Premium placement enabled.' : 'Premium placement disabled.');
    } catch (error) {
      setBoostMessage(error instanceof Error ? error.message : 'Unable to update premium placement.');
    } finally {
      setBoostSaving(false);
    }
  };

  const handleDeletePhoto = async (id: string) => {
    if (!hostel) return;

    const previousPhotos = photos;
    const nextPhotos = photos
      .filter((p) => p.id !== id)
      .map((photo, index) => ({
        ...photo,
        sort_order: index + 1,
      }));

    setPhotos(nextPhotos);
    setHostel((prev) =>
      prev
        ? {
            ...prev,
            photoGallery: nextPhotos.map((photo) => ({ id: photo.id, src: photo.url, alt: photo.alt })),
          }
        : prev
    );

    try {
      // Persist photos to Supabase via API
      const resp = await fetch(`/api/hostels/${hostel.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ photos: nextPhotos.map((photo) => photo.url) }),
      });

      if (!resp.ok) throw new Error('Failed to save photos');
    } catch (error) {
      setPhotos(previousPhotos);
      setHostel((prev) =>
        prev
          ? {
              ...prev,
              photoGallery: previousPhotos.map((photo) => ({ id: photo.id, src: photo.url, alt: photo.alt })),
            }
          : prev
      );
      setUploadError(error instanceof Error ? error.message : 'Unable to delete photo.');
    }
  };

  const handleUploadPhoto = async () => {
    if (!hostel) return;
    if (!selectedFile) {
      setUploadError('Please select an image to upload.');
      return;
    }

    const validationError = validateImageFile(selectedFile);
    if (validationError) {
      setUploadError(validationError);
      return;
    }

    setUploadError('');
    setUploading(true);

    const previousPhotos = photos;

    try {
      const url = await uploadFileToCloudinary(selectedFile);
      const nextPhotos = [
        ...photos,
        {
          id: `${hostel.id}-${Date.now()}`,
          url,
          alt: photoAlt || selectedFile.name,
          sort_order: photos.length + 1,
        },
      ];

      setPhotos(nextPhotos);
      setHostel((prev) =>
        prev
          ? {
              ...prev,
              photoGallery: nextPhotos.map((photo) => ({ id: photo.id, src: photo.url, alt: photo.alt })),
            }
          : prev
      );
      // Persist photos to Supabase via API (photos is an array of URLs)
      const resp = await fetch(`/api/hostels/${hostel.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ photos: nextPhotos.map((photo) => photo.url) }),
      });

      if (!resp.ok) throw new Error('Failed to save photos');
      setSelectedFile(null);
      setPhotoAlt('');
    } catch (error) {
      setPhotos(previousPhotos);
      setHostel((prev) =>
        prev
          ? {
              ...prev,
              photoGallery: previousPhotos.map((photo) => ({ id: photo.id, src: photo.url, alt: photo.alt })),
            }
          : prev
      );
      setUploadError(error instanceof Error ? error.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const tabs: { key: Tab; label: string; icon: string; badge?: number }[] = [
    { key: 'overview', label: 'Overview', icon: 'HomeIcon' },
    { key: 'edit', label: 'Edit Listing', icon: 'PencilSquareIcon' },
    { key: 'photos', label: 'Photos', icon: 'PhotoIcon' },
    { key: 'interests', label: 'Interest Requests', icon: 'InboxIcon', badge: newInterestCount },
    { key: 'subscription', label: 'Subscription', icon: 'CreditCardIcon' },
  ];

  return (
    <AdminGuard>
      <main className="min-h-screen bg-cream">
        {/* Top bar */}
        <div className="bg-navy px-4 sm:px-6 py-4 flex items-center justify-between sticky top-0 z-40 shadow-navy-md">
        <Link href="/home" className="flex items-center gap-3">
          <Image
            src="/assets/images/mukono_hostel_grid_logo-1785679278774.png"
            alt="Mukono Hostel Grid logo"
            width={30}
            height={30}
            className="object-contain"
            style={{ width: 30, height: 30 }}
          />
          <span className="text-white font-display font-light text-base hidden sm:block">Mukono Hostel Grid</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/home"
            className="hidden sm:inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.24em] text-white transition hover:bg-white/20"
          >
            Home
          </Link>
          <div className="flex items-center gap-2 bg-white/10 rounded-full px-3 py-1.5">
            <Icon name="UserCircleIcon" size={16} className="text-white/70" />
            <span className="text-white/80 text-xs font-medium">{hostel.name}</span>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="text-white/50 hover:text-white text-xs font-medium transition-colors flex items-center gap-1.5"
          >
            <Icon name="ArrowRightOnRectangleIcon" size={14} />
            <span className="hidden sm:block">Sign out</span>
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Page header */}
        <div className="mb-6">
          <h1 className="font-display font-light text-navy text-2xl sm:text-3xl mb-1">Admin Dashboard</h1>
          <p className="text-graphite text-sm">Manage your hostel listing, photos, and interest requests.</p>
        </div>

        {/* Tab nav */}
        <div role="tablist" aria-label="Dashboard sections" className="sticky top-[64px] z-40 flex gap-1 bg-white rounded-2xl p-1.5 shadow-navy-sm border border-navy/8 mb-8 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all relative flex-shrink-0 ${
                activeTab === tab.key
                  ? 'bg-navy text-white shadow-navy-sm'
                  : 'text-graphite hover:text-navy hover:bg-cream'
              }`}
            >
              <Icon name={tab.icon as any} size={14} />
              <span className="hidden sm:block">{tab.label}</span>
              <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
              {tab.badge && tab.badge > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-ochre text-navy text-2xs font-black rounded-full flex items-center justify-center">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && hostel && (
          <OverviewTab
            hostel={hostel}
            interests={interests}
            newInterestCount={newInterestCount}
            boostSaving={boostSaving}
            boostMessage={boostMessage}
            onSelectTab={setActiveTab}
            onBoostToggle={handleBoostToggle}
            onAcknowledge={handleAcknowledge}
          />
        )}

        {activeTab === 'interests' && (
          <InterestsTab
            interests={interests}
            newInterestCount={newInterestCount}
            onRefresh={handleRefreshInterests}
            onAcknowledge={handleAcknowledge}
          />
        )}

        {activeTab === 'photos' && (
          <PhotosTab
            photos={photos}
            selectedFile={selectedFile}
            photoAlt={photoAlt}
            uploading={uploading}
            uploadError={uploadError}
            onAltChange={setPhotoAlt}
            onSelectFile={handleSelectedFile}
            onUpload={handleUploadPhoto}
            onDeletePhoto={handleDeletePhoto}
          />
        )}

        {activeTab === 'edit' && hostel && (
          <EditTab
            hostel={hostel}
            saving={saving}
            saveSuccess={saveSuccess}
            errorMessage={saveError}
            onChange={(patch) => setHostel((current) => (current ? { ...current, ...patch } : current))}
            onSave={handleSaveListing}
          />
        )}

        {activeTab === 'subscription' && hostel && (
          <SubscriptionTab hostel={hostel} saving={saving} onRenew={handleRenew} />
        )}

      </div>
    </main>
  </AdminGuard>
  );
}
