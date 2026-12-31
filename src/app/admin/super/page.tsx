"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Icon from '../../../components/ui/AppIcon';
import AdminGuard from '../../../components/AdminGuard';
import { signOutAdmin } from '../../../lib/adminAuth';
import { getAllHostels, type HostelData, type PipelineStatus } from '../../../lib/hostelData';
import { generatePassword, generateUsername } from '../../../lib/credentials';

type SuperAdminRole = 'super_admin' | 'hostel_admin';

const PIPELINE_OPTIONS: { value: PipelineStatus; label: string }[] = [
  { value: 'prospective', label: 'Prospective' },
  { value: 'visited', label: 'Visited' },
  { value: 'photos_pending', label: 'Photos Pending' },
  { value: 'owner_contacted', label: 'Owner Contacted' },
  { value: 'ready_for_listing', label: 'Ready for Listing' },
];

interface AdminUser {
  id: string;
  username: string;
  role: SuperAdminRole;
  hostelId?: string | null;
}

interface PlatformStatus {
  checkedAt: string;
  hostelData: string;
  adminAndReportData: string;
  scheduledTasks: string;
}

export default function SuperAdminPage() {
  const router = useRouter();
  const [hostels, setHostels] = useState<HostelData[]>(() => getAllHostels());
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [hostelName, setHostelName] = useState('');
  const [hostelWhatsapp, setHostelWhatsapp] = useState('');
  const [role, setRole] = useState<SuperAdminRole>('hostel_admin');
  const [showStatus, setShowStatus] = useState(false);
  const [platformStatus, setPlatformStatus] = useState<PlatformStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState('');
  const [pipelineFilter, setPipelineFilter] = useState<'all' | PipelineStatus>('all');
  const [editingHostelId, setEditingHostelId] = useState<string | null>(null);
  const [boostUpdatingHostelId, setBoostUpdatingHostelId] = useState<string | null>(null);
  const [pipelineMessage, setPipelineMessage] = useState('');
  const [boostMessage, setBoostMessage] = useState('');
  const [pendingDeleteHostelId, setPendingDeleteHostelId] = useState<string | null>(null);
  const [deletingHostelId, setDeletingHostelId] = useState<string | null>(null);
  const [deleteMessage, setDeleteMessage] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [generatedCredentials, setGeneratedCredentials] = useState<{
    username: string;
    password: string;
    hostelName: string;
    role: SuperAdminRole;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadHostels() {
      try {
        const response = await fetch('/api/hostels/all', { cache: 'no-store' });
        if (!response.ok) {
          throw new Error('Unable to load hostels');
        }
        const nextHostels = (await response.json()) as HostelData[];
        if (!cancelled) {
          setHostels(nextHostels);
        }
      } catch {
        if (!cancelled) {
          setHostels(getAllHostels());
        }
      }
    }

    async function loadAdmins() {
      try {
        const response = await fetch('/api/admin/users', { cache: 'no-store' });
        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload?.error || 'Unable to load admin accounts.');
        }
        if (!cancelled) setAdmins(Array.isArray(payload) ? payload : []);
      } catch (error) {
        if (!cancelled) {
          setFormMessage(error instanceof Error ? error.message : 'Unable to load admin accounts.');
        }
      }
    }

    void loadHostels();
    void loadAdmins();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSignOut = () => {
    signOutAdmin();
    router.replace('/admin/login');
  };

  const loadPlatformStatus = async () => {
    setStatusLoading(true);
    setStatusError('');

    try {
      const response = await fetch('/api/admin/status', { cache: 'no-store' });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || payload?.message || 'Unable to load platform status.');
      }
      setPlatformStatus(payload as PlatformStatus);
    } catch (error) {
      setStatusError(error instanceof Error ? error.message : 'Unable to load platform status.');
    } finally {
      setStatusLoading(false);
    }
  };

  const handleCreateAdmin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedHostelName = hostelName.trim();
    const trimmedWhatsapp = hostelWhatsapp.trim();
    const isHostelAdmin = role === 'hostel_admin';

    if (!trimmedHostelName) {
      setFormMessage(isHostelAdmin ? 'Please enter a hostel name.' : 'Please enter an admin display name.');
      return;
    }

    if (isHostelAdmin && !trimmedWhatsapp) {
      setFormMessage('Please enter the hostel WhatsApp/contact number.');
      return;
    }

    if (isHostelAdmin && !/^\+\d{7,15}$/.test(trimmedWhatsapp)) {
      setFormMessage('Phone should start with + and include country code, e.g. +256700000000');
      return;
    }

    const generatedUsername = generateUsername(trimmedHostelName);
    const generatedPassword = generatePassword();
    let newHostel: HostelData | null = null;

    try {
      if (isHostelAdmin) {
        const response = await fetch('/api/hostels', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: trimmedHostelName,
            price_min: 150000,
            price_max: 220000,
            self_contained: false,
            distance_from_campus_minutes: 8,
            room_status: 'available',
            verified: true,
            safety: {
              fence: true,
              cctv: false,
              guard: false,
              gate_curfew: true,
              curfew_time: '10:00 PM',
            },
            img: 'https://images.unsplash.com/photo-1494526585095-c41746248156?w=800&q=80',
            imgAlt: `${trimmedHostelName} hostel listing`,
            walkDistance: '8 min walk from UCU campus',
            priceLabel: 'UGX 150,000',
            priceRange: '– 220,000 / month',
            roomType: 'Shared',
            statusLabel: 'Rooms Available',
            mainImage: 'https://images.unsplash.com/photo-1494526585095-c41746248156?w=1200&q=80',
            photoGallery: [],
            houseRules: 'No visitors after 10pm. Respect quiet hours. Keep shared spaces clean.',
            mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=0.3476,32.9053',
            gpsPin: '0.3476,32.9053',
            phone: trimmedWhatsapp,
            whatsapp: trimmedWhatsapp.replace(/^\+/, ''),
            subscription_status: 'trial',
            trial_start_date: new Date().toISOString().slice(0, 10),
            subscription_expiry_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString().slice(0, 10),
            pipeline_status: 'prospective',
          }),
        });
        const hostelPayload = await response.json();
        if (!response.ok) {
          throw new Error(hostelPayload?.error || 'Unable to create hostel.');
        }
        newHostel = hostelPayload as HostelData;
      }

      const adminResponse = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: generatedUsername,
          password: generatedPassword,
          role,
          hostelId: newHostel?.id,
        }),
      });
      const adminPayload = await adminResponse.json();
      if (!adminResponse.ok) {
        if (newHostel) {
          const cleanup = await fetch(`/api/hostels/${encodeURIComponent(newHostel.id)}`, { method: 'DELETE' });
          if (!cleanup.ok) {
            throw new Error(`${adminPayload?.error || 'Unable to create admin account.'} The new hostel could not be removed.`);
          }
        }
        throw new Error(adminPayload?.error || 'Unable to create admin account.');
      }

      setAdmins((current) => [...current, adminPayload as AdminUser]);
      if (newHostel) {
        setHostels((current) => [...current, newHostel as HostelData]);
      }
      setHostelName('');
      setHostelWhatsapp('');
      setGeneratedCredentials({ username: generatedUsername, password: generatedPassword, hostelName: trimmedHostelName, role });
      setFormMessage(
        newHostel
          ? `Created ${trimmedHostelName}, its hostel listing, and admin account.`
          : `Created admin account for ${trimmedHostelName}.`,
      );
    } catch (error) {
      setFormMessage(error instanceof Error ? error.message : 'Unable to create admin account.');
    }
  };

  const filteredHostels = pipelineFilter === 'all' ? hostels : hostels.filter((hostel) => hostel.pipeline_status === pipelineFilter);

  const handlePipelineStatusUpdate = async (hostelId: string, pipeline_status: PipelineStatus) => {
    setEditingHostelId(hostelId);
    setPipelineMessage('');

    try {
      const response = await fetch(`/api/hostels/${encodeURIComponent(hostelId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pipeline_status }),
      });

      if (!response.ok) {
        const json = await response.json();
        throw new Error(json?.error || 'Unable to update pipeline status');
      }

      const updated = (await response.json()) as HostelData;
      setHostels((current) => current.map((hostel) => (hostel.id === hostelId ? { ...hostel, pipeline_status } : hostel)));
      setPipelineMessage(`Updated ${updated.name} to ${pipeline_status.replace('_', ' ')}.`);
    } catch (error) {
      setPipelineMessage(error instanceof Error ? error.message : 'Unable to update pipeline status.');
    } finally {
      setEditingHostelId(null);
    }
  };

  const handleBoostToggle = async (hostelId: string, is_boosted: boolean) => {
    // NOTE: Payment gating for premium placement is NOT implemented here yet.
    // This toggle immediately applies the premium placement flag to the hostel.
    setBoostUpdatingHostelId(hostelId);
    setBoostMessage('');
    setDeleteMessage('');

    try {
      const response = await fetch(`/api/hostels/${encodeURIComponent(hostelId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_boosted }),
      });

      if (!response.ok) {
        const json = await response.json();
        throw new Error(json?.error || 'Unable to update boost status');
      }

      const updated = (await response.json()) as HostelData;
      setHostels((current) => current.map((hostel) => (hostel.id === hostelId ? { ...hostel, is_boosted } : hostel)));
      setBoostMessage(`Updated ${updated.name} to ${is_boosted ? 'Premium placement' : 'Standard placement'}.`);
    } catch (error) {
      setBoostMessage(error instanceof Error ? error.message : 'Unable to update boost status.');
    } finally {
      setBoostUpdatingHostelId(null);
    }
  };

  const handleDeleteHostel = async (hostel: HostelData) => {
    setDeletingHostelId(hostel.id);
    setDeleteError('');
    setDeleteMessage('');

    try {
      const response = await fetch(`/api/hostels/${encodeURIComponent(hostel.id)}`, {
        method: 'DELETE',
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || 'Unable to delete hostel');
      }

      setHostels((current) => current.filter((item) => item.id !== hostel.id));
      setPendingDeleteHostelId(null);
      setDeleteMessage(`${hostel.name} was deleted successfully.`);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Unable to delete hostel.');
    } finally {
      setDeletingHostelId(null);
    }
  };

  return (
    <AdminGuard>
      <main className="min-h-screen bg-cream">
        <div className="bg-navy px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-40">
          <button type="button" onClick={() => router.push('/home')} className="flex items-center gap-3 text-white">
            <span className="text-white font-display font-light">Mukono Hostel Grid</span>
          </button>
          <div className="flex items-center gap-3">
            <button type="button" onClick={handleSignOut} className="text-white/60 text-xs">Sign out</button>
          </div>
        </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="font-display font-light text-navy text-2xl mb-2">Super Admin</h1>
        <p className="text-graphite text-sm mb-6">Manage system-wide settings, user roles, and reports.</p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-navy/6">
            <h3 className="text-navy font-bold text-sm mb-2">User Roles</h3>
            <p className="text-graphite text-sm">Create a hostel account or another super-admin account.</p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => router.push('#add-admin')}
                className="text-teal text-xs font-bold flex items-center gap-2"
              >
                <Icon name="UserPlusIcon" size={14} /> Add Admin
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-navy/6">
            <h3 className="text-navy font-bold text-sm mb-2">Reports</h3>
            <p className="text-graphite text-sm">Review recent reports and escalate if necessary.</p>
            <div className="mt-3 flex gap-2">
              <Link href="/admin/reports" className="text-teal text-xs font-bold flex items-center gap-2"><Icon name="InboxIcon" size={14} /> Open Inbox</Link>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-navy/6">
            <h3 className="text-navy font-bold text-sm mb-2">System</h3>
            <p className="text-graphite text-sm">System status, backups, and scheduled tasks.</p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const shouldShow = !showStatus;
                  setShowStatus(shouldShow);
                  if (shouldShow) void loadPlatformStatus();
                }}
                className="text-red-600 text-xs font-bold flex items-center gap-2"
              >
                <Icon name="ServerStackIcon" size={14} /> {showStatus ? 'Hide Status' : 'View Status'}
              </button>
            </div>
          </div>
        </div>

        {showStatus && (
          <div className="mt-6 rounded-3xl border border-navy/10 bg-white p-5 shadow-navy-sm">
            <h2 className="text-navy font-semibold mb-3">Platform Status</h2>
            {statusLoading ? <p className="text-sm text-graphite">Loading platform status...</p> : null}
            {statusError ? <p role="alert" className="text-sm text-red-600">{statusError}</p> : null}
            {platformStatus && !statusLoading ? (
              <>
                <dl className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-3xl bg-emerald-50 p-4">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Hostel data</dt>
                    <dd className="mt-1 text-sm font-semibold text-emerald-800">{platformStatus.hostelData}</dd>
                  </div>
                  <div className="rounded-3xl bg-teal-50 p-4">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-teal-700">Admin and report data</dt>
                    <dd className="mt-1 text-sm font-semibold text-teal-800">{platformStatus.adminAndReportData}</dd>
                  </div>
                  <div className="rounded-3xl bg-ochre-50 p-4">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-ochre-700">Scheduled tasks</dt>
                    <dd className="mt-1 text-sm font-semibold text-ochre-800">{platformStatus.scheduledTasks}</dd>
                  </div>
                </dl>
                <p className="mt-3 text-xs text-graphite">
                  Last checked: {new Date(platformStatus.checkedAt).toLocaleString()}
                </p>
              </>
            ) : null}
          </div>
        )}

        <section id="add-admin" className="mt-8 rounded-[2rem] bg-white p-8 shadow-navy-sm border border-navy/10">
          <h2 className="text-xl font-semibold text-navy mb-4">
            {role === 'hostel_admin' ? 'Create Hostel & Admin Account' : 'Create Super Admin Account'}
          </h2>
          <form onSubmit={handleCreateAdmin} className="space-y-4">
            <div>
              <label htmlFor="hostel-name" className="text-sm font-semibold text-graphite">
                {role === 'hostel_admin' ? 'Hostel Name' : 'Admin Display Name'}
              </label>
              <input
                id="hostel-name"
                value={hostelName}
                onChange={(event) => setHostelName(event.target.value)}
                className="mt-2 w-full rounded-3xl border border-navy/10 bg-cream px-4 py-3 text-sm text-navy outline-none"
                placeholder={role === 'hostel_admin' ? 'e.g. Green Valley Hostel' : 'e.g. Platform Manager'}
              />
            </div>

            {role === 'hostel_admin' && (
              <div>
                <label htmlFor="hostel-whatsapp" className="text-sm font-semibold text-graphite">Hostel WhatsApp/Contact Number</label>
                <input
                  id="hostel-whatsapp"
                  value={hostelWhatsapp}
                  onChange={(event) => setHostelWhatsapp(event.target.value)}
                  className="mt-2 w-full rounded-3xl border border-navy/10 bg-cream px-4 py-3 text-sm text-navy outline-none"
                  placeholder="e.g. +256700000000"
                />
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-graphite">Role</label>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('hostel_admin')}
                    className={`rounded-3xl border px-4 py-2 text-xs font-bold uppercase tracking-wide transition ${
                      role === 'hostel_admin' ? 'border-navy bg-navy/5 text-navy' : 'border-navy/10 bg-white text-graphite'
                    }`}
                  >
                    Hostel Admin
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('super_admin')}
                    className={`rounded-3xl border px-4 py-2 text-xs font-bold uppercase tracking-wide transition ${
                      role === 'super_admin' ? 'border-navy bg-navy/5 text-navy' : 'border-navy/10 bg-white text-graphite'
                    }`}
                  >
                    Super Admin
                  </button>
                </div>
              </div>

            </div>

            <button className="rounded-3xl bg-navy px-5 py-3 text-sm font-bold uppercase tracking-[0.24em] text-white transition hover:bg-navy-mid">
              Create Admin
            </button>
            {formMessage && <p className="text-sm text-teal">{formMessage}</p>}
            {generatedCredentials && (
              <div className="rounded-3xl border border-teal/20 bg-teal-50 p-4 text-sm text-teal-700">
                <p className="font-semibold">Credentials created</p>
                <p>{generatedCredentials.role === 'hostel_admin' ? 'Hostel' : 'Account'}: {generatedCredentials.hostelName}</p>
                <p>Username: {generatedCredentials.username}</p>
                <p>Password: {generatedCredentials.password}</p>
              </div>
            )}
          </form>
        </section>

        <section className="mt-6 rounded-[2rem] bg-white p-8 shadow-navy-sm border border-navy/10">
          <h2 className="text-xl font-semibold text-navy mb-4">Admin Accounts</h2>
          <div className="space-y-3">
            {admins.map((admin) => (
              <div key={admin.id} className="rounded-3xl border border-navy/10 bg-cream p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-navy">{admin.username}</p>
                    <p className="text-graphite text-sm">{admin.role === 'super_admin' ? 'Super Admin' : `Hostel Admin • ${hostels.find((h) => h.id === admin.hostelId)?.name ?? 'Unassigned'}`}</p>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-navy">
                    {admin.role === 'super_admin' ? 'Super' : 'Hostel'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6 rounded-[2rem] bg-white p-8 shadow-navy-sm border border-navy/10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-navy">Onboarding Pipeline</h2>
              <p className="text-graphite text-sm">View and update each hostel's pipeline status.</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label htmlFor="pipeline-filter" className="text-sm font-semibold text-graphite">
                Filter by status
              </label>
              <select
                id="pipeline-filter"
                value={pipelineFilter}
                onChange={(event) => setPipelineFilter(event.target.value as 'all' | PipelineStatus)}
                className="rounded-3xl border border-navy/10 bg-cream px-4 py-3 text-sm text-navy outline-none"
              >
                <option value="all">All pipelines</option>
                {PIPELINE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {pipelineMessage ? (
            <div className="mt-4 rounded-3xl border border-teal/20 bg-teal-50 p-4 text-sm text-teal-700">
              {pipelineMessage}
            </div>
          ) : null}

          <div className="mt-6 overflow-hidden rounded-3xl border border-navy/10">
            <div className="grid grid-cols-1 gap-px bg-navy/5 text-left text-xs uppercase tracking-[0.24em] text-navy/60 sm:grid-cols-[2fr_1fr_1fr]">
              <div className="bg-cream px-4 py-3">Hostel</div>
              <div className="bg-cream px-4 py-3">Current Stage</div>
              <div className="bg-cream px-4 py-3">Update</div>
            </div>
            {filteredHostels.length === 0 ? (
              <div className="bg-cream p-6 text-sm text-graphite">No hostels match the selected pipeline filter.</div>
            ) : (
              filteredHostels.map((hostel) => (
                <div key={hostel.id} className="grid grid-cols-1 gap-px bg-navy/5 sm:grid-cols-[2fr_1fr_1fr]">
                  <div className="bg-white px-4 py-4">
                    <p className="font-semibold text-navy">{hostel.name}</p>
                    <p className="text-graphite text-sm">{hostel.walkDistance}</p>
                  </div>
                  <div className="bg-white px-4 py-4">
                    <span className="inline-flex rounded-full bg-navy/5 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-navy">
                      {PIPELINE_OPTIONS.find((option) => option.value === hostel.pipeline_status)?.label ?? hostel.pipeline_status}
                    </span>
                  </div>
                  <div className="bg-white px-4 py-4">
                    <select
                      value={hostel.pipeline_status}
                      onChange={(event) => handlePipelineStatusUpdate(hostel.id, event.target.value as PipelineStatus)}
                      disabled={editingHostelId === hostel.id}
                      className="w-full rounded-3xl border border-navy/10 bg-cream px-4 py-3 text-sm text-navy outline-none"
                    >
                      {PIPELINE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
        <section className="mt-6 rounded-[2rem] bg-white p-8 shadow-navy-sm border border-navy/10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-navy">Premium Placement</h2>
              <p className="text-graphite text-sm">Manage which listings are pinned in student search results.</p>
            </div>
            {boostMessage ? (
              <div className="rounded-3xl border border-teal/20 bg-teal-50 px-4 py-3 text-sm text-teal-700">
                {boostMessage}
              </div>
            ) : null}
          </div>

          <div className="mt-6 space-y-4">
            {deleteMessage ? (
              <div className="rounded-3xl border border-teal/20 bg-teal-50 px-4 py-3 text-sm text-teal-700">
                {deleteMessage}
              </div>
            ) : null}
            {deleteError ? (
              <div className="rounded-3xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {deleteError}
              </div>
            ) : null}
            {hostels.map((hostel) => (
              <div key={hostel.id} className="rounded-3xl border border-navy/10 bg-cream p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-navy">{hostel.name}</p>
                    <p className="text-graphite text-sm">{hostel.walkDistance}</p>
                    <span className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] ${hostel.is_boosted ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>
                      {hostel.is_boosted ? 'Premium' : 'Standard'}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <button
                      type="button"
                      onClick={() => handleBoostToggle(hostel.id, !hostel.is_boosted)}
                      disabled={boostUpdatingHostelId === hostel.id || deletingHostelId === hostel.id}
                      className="rounded-3xl bg-navy px-4 py-3 text-xs font-bold uppercase tracking-[0.24em] text-white transition hover:bg-navy-mid disabled:cursor-not-allowed disabled:bg-navy/40"
                    >
                      {boostUpdatingHostelId === hostel.id ? 'Saving...' : hostel.is_boosted ? 'Remove boost' : 'Boost listing'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDeleteHostelId(hostel.id)}
                      disabled={deletingHostelId === hostel.id}
                      className="rounded-3xl border border-red-200 bg-white px-4 py-3 text-xs font-bold uppercase tracking-[0.24em] text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {pendingDeleteHostelId === hostel.id ? (
                  <div className="mt-4 rounded-3xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <p>
                      Delete <span className="font-semibold">{hostel.name}</span>? This action is permanent and will remove related interest requests and reports.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleDeleteHostel(hostel)}
                        disabled={deletingHostelId === hostel.id}
                        className="rounded-3xl bg-red-600 px-4 py-3 text-xs font-bold uppercase tracking-[0.24em] text-white transition hover:bg-red-700 disabled:opacity-50"
                      >
                        {deletingHostelId === hostel.id ? 'Deleting...' : 'Yes, delete'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteHostelId(null)}
                        className="rounded-3xl border border-red-200 bg-white px-4 py-3 text-xs font-bold uppercase tracking-[0.24em] text-red-700 transition hover:bg-red-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </section>      </div>
    </main>
    </AdminGuard>
  );
}
