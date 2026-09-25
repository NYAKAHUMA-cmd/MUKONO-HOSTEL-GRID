"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Icon from '../../../components/ui/AppIcon';
import AdminGuard from '../../../components/AdminGuard';
import { signOutAdmin, getAdminAuth } from '../../../lib/adminAuth';
import { getHostelById, type HostelData } from '../../../lib/hostelData';

const statusColors: Record<'trial' | 'active' | 'lapsed', string> = {
  trial: 'bg-ochre/15 text-ochre border-ochre/30',
  active: 'bg-teal/15 text-teal border-teal/30',
  lapsed: 'bg-red-50 text-red-600 border-red-200',
};

type SubscriptionStatus = 'trial' | 'active' | 'lapsed';
type RoomStatus = 'available' | 'soon_available' | 'full';
type InterestStatus = 'new' | 'acknowledged' | 'contacted' | 'closed';
type PreferredRoomType = 'any' | 'self-contained' | 'shared';
type Tab = 'overview' | 'edit' | 'interests' | 'subscription' | 'photos';

interface InterestRequest {
  id: string;
  hostel_id: string;
  hostel_name: string;
  student_name?: string;
  student_contact: string;
  preferred_room_type: PreferredRoomType;
  message?: string;
  status: InterestStatus;
  created_at: string;
}

interface Photo {
  id: string;
  url: string;
  alt: string;
  sort_order: number;
}

function validateImageFile(file: File): string | null {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const maxSizeBytes = 5 * 1024 * 1024;

  if (!allowedTypes.includes(file.type)) {
    return 'Please upload a JPG, PNG, or WebP image.';
  }

  if (file.size > maxSizeBytes) {
    return 'Image must be 5MB or smaller.';
  }

  return null;
}

async function uploadFileToCloudinary(file: File) {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error('Cloudinary is not configured. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET.');
  }

  const uploadUrl = `https://api.cloudinary.com/v1_1/${cloudName}/upload`;
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);
  formData.append('folder', 'mukono_hostel_grid');

  const response = await fetch(uploadUrl, {
    method: 'POST',
    body: formData,
  });

  const json = await response.json();
  if (!response.ok) {
    throw new Error(json.error?.message || 'Cloudinary upload failed.');
  }

  return json.secure_url as string;
}

const MOCK_PHOTOS: Photo[] = [
  { id: 'p1', url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=400&q=80', alt: 'Main room with bed and desk', sort_order: 1 },
  { id: 'p2', url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&q=80', alt: 'Bathroom with clean tiles', sort_order: 2 },
  { id: 'p3', url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&q=80', alt: 'Compound with security gate', sort_order: 3 },
];

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

function addMonths(dateStr: string, months: number) {
  const d = new Date(dateStr);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split('T')[0];
}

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
        // Prefer server-side photos array (Supabase) or fall back to in-repo photoGallery
        const serverPhotos = (currentHostel as any).photos ?? currentHostel.photoGallery ?? [];
        setPhotos(mapHostelGalleryToPhotos(
          Array.isArray(serverPhotos)
            ? serverPhotos.map((src: string, idx: number) => ({ id: `${currentHostel.id}-p${idx + 1}`, src, alt: '' }))
            : []
        ));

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
      setUploadError(error instanceof Error ? error.message : 'Unable to save listing.');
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
            style={{ width: 'auto', height: 'auto' }}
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
        <div className="flex gap-1 bg-white rounded-2xl p-1.5 shadow-navy-sm border border-navy/8 mb-8 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.key}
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

        {/* ── OVERVIEW TAB ── */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Interest count */}
              <div className="bg-white rounded-3xl p-6 shadow-navy-sm border border-navy/5">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-2xl bg-ochre/15 flex items-center justify-center">
                    <Icon name="InboxIcon" size={20} className="text-ochre" />
                  </div>
                  {newInterestCount > 0 && (
                    <span className="bg-ochre text-navy text-xs font-black px-2 py-0.5 rounded-full">
                      {newInterestCount} new
                    </span>
                  )}
                </div>
                <p className="text-3xl font-display font-light text-navy mb-1">{interests.length}</p>
                <p className="text-graphite text-xs font-medium uppercase tracking-widest">Interest Requests</p>
                <button
                  onClick={() => setActiveTab('interests')}
                  className="mt-4 text-ochre text-xs font-bold flex items-center gap-1 hover:gap-2 transition-all"
                >
                  View all <Icon name="ArrowRightIcon" size={12} />
                </button>
              </div>

              {/* Subscription status */}
              <div className="bg-white rounded-3xl p-6 shadow-navy-sm border border-navy/5">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-2xl bg-teal/15 flex items-center justify-center">
                    <Icon name="CreditCardIcon" size={20} className="text-teal" />
                  </div>
                </div>
                <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wide mb-2 ${statusColors[hostel.subscription_status]}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  {hostel.subscription_status}
                </div>
                <p className="text-graphite text-xs font-medium uppercase tracking-widest">Subscription</p>
                {hostel.subscription_status === 'trial' && (
                  <p className="text-graphite-faint text-xs mt-1">
                    Trial ends {formatDate(addMonths(hostel.trial_start_date, 4))}
                  </p>
                )}
                <button
                  onClick={() => setActiveTab('subscription')}
                  className="mt-4 text-teal text-xs font-bold flex items-center gap-1 hover:gap-2 transition-all"
                >
                  Manage <Icon name="ArrowRightIcon" size={12} />
                </button>
              </div>

              {/* Listing status */}
              <div className="bg-white rounded-3xl p-6 shadow-navy-sm border border-navy/5">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-2xl bg-navy/8 flex items-center justify-center">
                    <Icon name="HomeIcon" size={20} className="text-navy" />
                  </div>
                  {hostel.verified && (
                    <div className="flex items-center gap-1 bg-teal/10 border border-teal/20 rounded-full px-2 py-0.5">
                      <Icon name="CheckBadgeIcon" size={12} className="text-teal" />
                      <span className="text-teal text-2xs font-bold">Verified</span>
                    </div>
                  )}
                </div>
                <p className="text-navy font-bold text-sm mb-1">{hostel.name}</p>
                <p className="text-graphite text-xs">
                  UGX {hostel.price_min.toLocaleString()} – {hostel.price_max.toLocaleString()} / sem
                </p>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <span className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] ${hostel.is_boosted ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>
                      {hostel.is_boosted ? 'Premium placement' : 'Standard listing'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleBoostToggle}
                    disabled={boostSaving}
                    className="rounded-3xl bg-navy px-4 py-3 text-xs font-bold uppercase tracking-[0.24em] text-white transition hover:bg-navy-mid disabled:cursor-not-allowed disabled:bg-navy/40"
                  >
                    {boostSaving ? 'Saving...' : hostel.is_boosted ? 'Disable premium' : 'Enable premium'}
                  </button>
                </div>
                {boostMessage ? (
                  <p className="mt-3 text-sm text-teal">{boostMessage}</p>
                ) : null}
              </div>
            </div>

            {/* Quick actions */}
            <div className="bg-white rounded-3xl p-6 shadow-navy-sm border border-navy/5">
              <h2 className="font-display font-light text-navy text-lg mb-4">Quick Actions</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { tab: 'edit' as Tab, icon: 'PencilSquareIcon', label: 'Edit Listing', color: 'bg-navy/8 text-navy' },
                  { tab: 'photos' as Tab, icon: 'PhotoIcon', label: 'Manage Photos', color: 'bg-ochre/10 text-ochre' },
                  { tab: 'interests' as Tab, icon: 'InboxIcon', label: 'View Interests', color: 'bg-teal/10 text-teal' },
                  { tab: 'subscription' as Tab, icon: 'CreditCardIcon', label: 'Subscription', color: 'bg-navy/8 text-navy' },
                ].map((action) => (
                  <button
                    key={action.tab}
                    onClick={() => setActiveTab(action.tab)}
                    className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-cream hover:bg-cream-dark transition-colors border border-navy/5"
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${action.color}`}>
                      <Icon name={action.icon as any} size={18} />
                    </div>
                    <span className="text-navy text-xs font-bold text-center leading-tight">{action.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Recent interests preview */}
            {interests.filter((i) => i.status === 'new').length > 0 && (
              <div className="bg-ochre/8 border border-ochre/20 rounded-3xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display font-light text-navy text-lg">New Interest Requests</h2>
                  <button
                    onClick={() => setActiveTab('interests')}
                    className="text-ochre text-xs font-bold flex items-center gap-1"
                  >
                    View all <Icon name="ArrowRightIcon" size={12} />
                  </button>
                </div>
                <div className="space-y-2">
                  {interests.filter((i) => i.status === 'new').slice(0, 3).map((req) => (
                    <div key={req.id} className="flex items-center justify-between bg-white rounded-2xl px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-ochre/15 flex items-center justify-center">
                          <Icon name="UserIcon" size={14} className="text-ochre" />
                        </div>
                        <div>
                          <p className="text-navy text-xs font-bold">
                            {req.student_contact || 'No contact provided'}
                          </p>
                          <p className="text-graphite-faint text-2xs">{formatDate(req.created_at)} at {formatTime(req.created_at)}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleAcknowledge(req.id)}
                        className="text-xs font-bold text-teal hover:text-teal-light transition-colors"
                      >
                        Acknowledge
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'interests' && (
          <div className="space-y-6">
            <div className="rounded-3xl bg-white p-6 shadow-navy-sm border border-navy/5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display font-light text-navy text-2xl">Interest Requests</h2>
                <p className="text-graphite text-sm">Incoming student inquiries for your hostel are displayed here.</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleRefreshInterests}
                  className="rounded-3xl border border-navy/10 bg-cream px-4 py-2 text-xs font-bold uppercase tracking-[0.24em] text-navy transition hover:bg-white"
                >
                  Refresh
                </button>
                <div className="rounded-3xl bg-ochre/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.24em] text-ochre">
                  {newInterestCount} new
                </div>
              </div>
            </div>

            {interests.length === 0 ? (
              <div className="rounded-3xl bg-cream p-6 text-center text-graphite">
                No interest requests have been submitted yet.
              </div>
            ) : (
              <div className="space-y-4">
                {interests.map((interest) => (
                  <div key={interest.id} className="rounded-3xl bg-white p-6 shadow-navy-sm border border-navy/5">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-teal/10 flex items-center justify-center">
                            <Icon name="UserIcon" size={18} className="text-teal" />
                          </div>
                          <div>
                            <p className="text-navy font-semibold text-sm">{interest.student_name || 'Anonymous student'}</p>
                            <p className="text-graphite text-xs">{interest.student_contact}</p>
                          </div>
                        </div>
                        <div className="grid gap-2 sm:grid-cols-3">
                          <div className="rounded-2xl bg-cream px-3 py-2 text-xs font-semibold text-navy">Preferred: {interest.preferred_room_type}</div>
                          <div className="rounded-2xl bg-cream px-3 py-2 text-xs font-semibold text-navy">Status: {interest.status}</div>
                          <div className="rounded-2xl bg-cream px-3 py-2 text-xs font-semibold text-navy">Created: {formatDate(interest.created_at)}</div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 items-start sm:items-end">
                        <div className="text-right">
                          <p className="text-graphite-faint text-xs">Hostel</p>
                          <p className="text-navy font-semibold text-sm">{interest.hostel_name}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAcknowledge(interest.id)}
                          className="rounded-3xl bg-teal px-4 py-2 text-xs font-bold uppercase tracking-[0.24em] text-white transition hover:bg-teal-dark"
                        >
                          Mark acknowledged
                        </button>
                      </div>
                    </div>

                    {interest.message ? (
                      <div className="mt-4 rounded-3xl bg-cream px-4 py-3 text-sm text-graphite">
                        <p className="font-semibold text-navy text-sm mb-1">Student message</p>
                        <p>{interest.message}</p>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'photos' && (
          <div className="space-y-6">
            <div className="rounded-3xl bg-white p-6 shadow-navy-sm border border-navy/5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display font-light text-navy text-xl">Photo Gallery</h2>
                  <p className="text-graphite text-sm">Upload and manage photos for your hostel listing.</p>
                </div>
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
                <div className="rounded-3xl border border-navy/10 bg-cream p-5">
                  <p className="text-graphite text-sm mb-4">Upload a new image directly from your browser using Cloudinary unsigned uploads.</p>
                  <div className="space-y-4">
                    <label className="block text-xs font-bold uppercase tracking-[0.24em] text-graphite">Image file</label>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      onChange={(event) => handleSelectedFile(event.target.files?.[0] ?? null)}
                      className="w-full rounded-3xl border border-navy/10 bg-white px-4 py-3 text-sm text-navy outline-none"
                    />
                    <p className="text-graphite text-xs">Accepted formats: JPG, PNG, WEBP. Max 5MB.</p>

                    <label className="block text-xs font-bold uppercase tracking-[0.24em] text-graphite">Image caption</label>
                    <input
                      value={photoAlt}
                      onChange={(event) => setPhotoAlt(event.target.value)}
                      placeholder="Describe this photo for students"
                      className="w-full rounded-3xl border border-navy/10 bg-white px-4 py-3 text-sm text-navy outline-none"
                    />

                    {uploadError ? <p className="text-red-600 text-xs">{uploadError}</p> : null}

                    <button
                      type="button"
                      onClick={handleUploadPhoto}
                      disabled={!selectedFile || uploading}
                      className="w-full rounded-3xl bg-navy px-4 py-3 text-sm font-bold text-white transition hover:bg-navy-mid disabled:cursor-not-allowed disabled:bg-navy/40"
                    >
                      {uploading ? 'Uploading...' : 'Upload Photo'}
                    </button>

                    {selectedFile ? (
                      <p className="text-graphite text-xs">Selected file: {selectedFile.name}</p>
                    ) : (
                      <p className="text-graphite text-xs">Choose an image to upload.</p>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="rounded-3xl border border-navy/10 bg-white p-5">
                    <div className="flex items-center justify-between gap-4 mb-4">
                      <div>
                        <h3 className="text-navy font-display font-light text-lg">Current gallery</h3>
                        <p className="text-graphite text-sm">Your current listing photos appear here.</p>
                      </div>
                      <span className="rounded-full border border-teal/20 bg-teal/10 px-3 py-1 text-2xs font-bold uppercase tracking-[0.24em] text-teal">
                        {photos.length} photos
                      </span>
                    </div>
                    {photos.length === 0 ? (
                      <p className="text-graphite text-sm">No gallery photos yet. Upload one to start.</p>
                    ) : (
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {photos.map((photo) => (
                          <div key={photo.id} className="group overflow-hidden rounded-3xl border border-navy/10 bg-cream">
                            <div className="relative aspect-[4/3]">
                              <Image
                                src={photo.url}
                                alt={photo.alt}
                                fill
                                sizes="(max-width: 768px) 100vw, 33vw"
                                className="object-cover"
                              />
                            </div>
                            <div className="flex flex-col gap-3 p-4">
                              <p className="text-sm font-semibold text-navy truncate">{photo.alt || 'Gallery photo'}</p>
                              <button
                                type="button"
                                onClick={() => handleDeletePhoto(photo.id)}
                                className="self-start text-xs font-bold text-red-600 hover:text-red-700"
                              >
                                Delete photo
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  </AdminGuard>
  );
}
