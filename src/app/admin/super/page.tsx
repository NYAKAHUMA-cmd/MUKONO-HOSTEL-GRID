"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Icon from '../../../components/ui/AppIcon';
import AdminGuard from '../../../components/AdminGuard';
import { signOutAdmin } from '../../../lib/adminAuth';
import { getAllHostels, type HostelData } from '../../../lib/hostelData';

type SuperAdminRole = 'super_admin' | 'hostel_admin';

function generateUsername(hostelName: string): string {
  const normalized = hostelName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '');
  return normalized ? `${normalized}_admin` : 'hostel_admin';
}

function generatePassword(): string {
  return `mhg${Math.floor(1000 + Math.random() * 9000)}`;
}

interface AdminUser {
  id: string;
  username: string;
  role: SuperAdminRole;
  hostelId?: string;
}

export default function SuperAdminPage() {
  const router = useRouter();
  const [hostels, setHostels] = useState<HostelData[]>(() => getAllHostels());
  const [admins, setAdmins] = useState<AdminUser[]>([
    { id: 'a1', username: 'superadmin', role: 'super_admin' },
  ]);
  const [hostelName, setHostelName] = useState('');
  const [role, setRole] = useState<SuperAdminRole>('hostel_admin');
  const [hostelId, setHostelId] = useState('');
  const [showStatus, setShowStatus] = useState(false);
  const [formMessage, setFormMessage] = useState('');
  const [generatedCredentials, setGeneratedCredentials] = useState<{ username: string; password: string; hostelName: string } | null>(null);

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
          setHostelId((current) => current || nextHostels[0]?.id || '');
        }
      } catch {
        if (!cancelled) {
          setHostels(getAllHostels());
          setHostelId((current) => current || getAllHostels()[0]?.id || '');
        }
      }
    }

    void loadHostels();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSignOut = () => {
    signOutAdmin();
    router.replace('/admin/login');
  };

  const handleCreateAdmin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedHostelName = hostelName.trim();
    if (!trimmedHostelName) {
      setFormMessage('Please enter a hostel name.');
      return;
    }

    const generatedUsername = generateUsername(trimmedHostelName);
    const generatedPassword = generatePassword();

    try {
      const response = await fetch('/api/hostels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedHostelName,
          price_min: 150000,
          price_max: 220000,
          self_contained: role === 'hostel_admin' ? false : true,
          distance_from_campus_minutes: 8,
          room_status: 'available',
          verified: true,
          safety: {
            fence: true,
            cctv: role === 'hostel_admin' ? false : true,
            guard: role === 'hostel_admin' ? false : true,
            gate_curfew: true,
            curfew_time: '10:00 PM',
          },
          img: 'https://images.unsplash.com/photo-1494526585095-c41746248156?w=800&q=80',
          imgAlt: `${trimmedHostelName} hostel listing`,
          contact: '+256700000000',
          walkDistance: '8 min walk from UCU campus',
          priceLabel: 'UGX 150,000',
          priceRange: '– 220,000 / month',
          roomType: role === 'hostel_admin' ? 'Shared' : 'Self-contained',
          statusLabel: 'Rooms Available',
          mainImage: 'https://images.unsplash.com/photo-1494526585095-c41746248156?w=1200&q=80',
          photoGallery: [],
          houseRules: 'No visitors after 10pm. Respect quiet hours. Keep shared spaces clean.',
          mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=0.3476,32.9053',
          gpsPin: '0.3476,32.9053',
          phone: '+256700000000',
          whatsapp: '256700000000',
          subscription_status: 'trial',
          trial_start_date: new Date().toISOString().slice(0, 10),
          subscription_expiry_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString().slice(0, 10),
        }),
      });

      if (!response.ok) {
        throw new Error('Unable to create hostel');
      }

      const newHostel = (await response.json()) as HostelData;
      const newAdmin: AdminUser = {
        id: `a${admins.length + 1}`,
        username: generatedUsername,
        role,
        hostelId: role === 'hostel_admin' ? newHostel.id : undefined,
      };

      setAdmins((current) => [...current, newAdmin]);
      setHostels((current) => [...current, newHostel]);
      setHostelId(role === 'hostel_admin' ? newHostel.id : (hostels[0]?.id ?? ''));
      setHostelName('');
      setGeneratedCredentials({ username: generatedUsername, password: generatedPassword, hostelName: trimmedHostelName });
      setFormMessage(`Created ${trimmedHostelName} and generated credentials.`);
    } catch {
      setFormMessage('Unable to create hostel right now.');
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
            <p className="text-graphite text-sm">Create and manage admin users for the platform.</p>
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
                onClick={() => setShowStatus((current) => !current)}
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
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-3xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">Uptime: 99.99%</div>
              <div className="rounded-3xl bg-teal-50 p-4 text-sm font-semibold text-teal-700">Reports queue: 4 open</div>
              <div className="rounded-3xl bg-ochre-50 p-4 text-sm font-semibold text-ochre-700">Next sync: 12 min</div>
            </div>
          </div>
        )}

        <section id="add-admin" className="mt-8 rounded-[2rem] bg-white p-8 shadow-navy-sm border border-navy/10">
          <h2 className="text-xl font-semibold text-navy mb-4">Create Admin Account</h2>
          <form onSubmit={handleCreateAdmin} className="space-y-4">
            <div>
              <label htmlFor="hostel-name" className="text-sm font-semibold text-graphite">Hostel Name</label>
              <input
                id="hostel-name"
                value={hostelName}
                onChange={(event) => setHostelName(event.target.value)}
                className="mt-2 w-full rounded-3xl border border-navy/10 bg-cream px-4 py-3 text-sm text-navy outline-none"
                placeholder="e.g. Green Valley Hostel"
              />
            </div>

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

              {role === 'hostel_admin' && (
                <div>
                  <label htmlFor="hostel-select" className="text-sm font-semibold text-graphite">Assign Hostel</label>
                  <select
                    id="hostel-select"
                    value={hostelId}
                    onChange={(event) => setHostelId(event.target.value)}
                    className="mt-2 w-full rounded-3xl border border-navy/10 bg-cream px-4 py-3 text-sm text-navy outline-none"
                  >
                    {hostels.map((hostel) => (
                      <option key={hostel.id} value={hostel.id}>
                        {hostel.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <button className="rounded-3xl bg-navy px-5 py-3 text-sm font-bold uppercase tracking-[0.24em] text-white transition hover:bg-navy-mid">
              Create Admin
            </button>
            {formMessage && <p className="text-sm text-teal">{formMessage}</p>}
            {generatedCredentials && (
              <div className="rounded-3xl border border-teal/20 bg-teal-50 p-4 text-sm text-teal-700">
                <p className="font-semibold">Credentials created</p>
                <p>Hostel: {generatedCredentials.hostelName}</p>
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
      </div>
    </main>
    </AdminGuard>
  );
}
