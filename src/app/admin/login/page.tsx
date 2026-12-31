'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Icon from '../../../components/ui/AppIcon';
import { signInAdmin } from '../../../lib/adminAuth';
import { getAllHostels, type HostelData } from '../../../lib/hostelData';

export default function AdminLoginPage() {
  const router = useRouter();
  const [hostels, setHostels] = useState<HostelData[]>(() => getAllHostels());
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'hostel' | 'super'>('hostel');
  const [selectedHostelId, setSelectedHostelId] = useState<string>(() => getAllHostels()[0]?.id ?? '');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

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
          setSelectedHostelId((current) =>
            nextHostels.some((hostel) => hostel.id === current) ? current : nextHostels[0]?.id || ''
          );
        }
      } catch {
        if (!cancelled) {
          setHostels(getAllHostels());
          setSelectedHostelId((current) => current || getAllHostels()[0]?.id || '');
        }
      }
    }

    void loadHostels();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMessage('Please enter your username and password.');
      return;
    }

    if (selectedRole === 'hostel' && !selectedHostelId) {
      setErrorMessage('Please select a hostel to manage.');
      return;
    }

    let role: 'hostel_admin' | 'super_admin';
    let sessionHostelId: string | undefined;

    try {
      const response = await fetch('/api/admin/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, hostelId: selectedHostelId }),
      });

      const body = (await response.json().catch(() => ({}))) as {
        message?: string;
        role?: 'hostel_admin' | 'super_admin';
        hostelId?: string | null;
      };

      if (!response.ok || !body.role) {
        setErrorMessage(body.message || 'Could not start a session.');
        return;
      }

      role = body.role;
      sessionHostelId = body.hostelId ?? undefined;
    } catch {
      setErrorMessage('Could not reach the server to start a session.');
      return;
    }

    signInAdmin(role, sessionHostelId ?? selectedHostelId);
    router.replace(role === 'super_admin' ? '/admin/super' : '/admin/dashboard');
  };

  return (
    <main className="min-h-screen bg-cream text-navy">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-10 sm:px-6">
        <div className="flex items-center justify-between gap-4 rounded-3xl bg-white/95 px-6 py-5 shadow-navy-sm border border-navy/10">
          <Link href="/home" className="inline-flex items-center gap-3 text-sm font-medium text-navy">
            <Image
              src="/assets/images/mukono_hostel_grid_logo-1785679278774.png"
              alt="Mukono Hostel Grid logo"
              width={36}
              height={36}
              className="object-contain"
              style={{ height: 'auto' }}
            />
            <span>Back to listings</span>
          </Link>
          <div className="hidden sm:flex items-center gap-3 text-sm text-graphite">
            <span>Find a Room</span>
            <span className="text-graphite/60">•</span>
            <span>Admin Login</span>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <section className="rounded-[2rem] bg-white p-8 shadow-navy-sm border border-navy/10">
            <div className="flex items-center gap-4 border-b border-navy/10 pb-6">
              <Image
                src="/assets/images/mukono_hostel_grid_logo-1785679278774.png"
                alt="Mukono Hostel Grid logo"
                width={44}
                height={44}
                className="object-contain"
                style={{ height: 'auto' }}
              />
              <div>
                <h1 className="text-3xl font-display font-light text-navy">Admin Portal</h1>
                <p className="mt-1 text-sm text-graphite">Sign in to manage your hostel listing</p>
              </div>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setSelectedRole('hostel')}
                className={`rounded-3xl border px-4 py-3 text-xs font-bold uppercase tracking-[0.24em] transition ${
                  selectedRole === 'hostel'
                    ? 'border-navy/10 bg-navy/5 text-navy'
                    : 'border-navy/10 bg-white text-graphite hover:bg-navy/5'
                }`}
              >
                Hostel Admin
              </button>
              <button
                type="button"
                onClick={() => setSelectedRole('super')}
                className={`rounded-3xl border px-4 py-3 text-xs font-bold uppercase tracking-[0.24em] transition ${
                  selectedRole === 'super'
                    ? 'border-navy/10 bg-navy/5 text-navy'
                    : 'border-navy/10 bg-white text-graphite hover:bg-navy/5'
                }`}
              >
                Super Admin
              </button>
            </div>

            {selectedRole === 'hostel' ? (
              <div className="mt-6">
                <label htmlFor="hostel" className="text-xs font-bold uppercase tracking-[0.24em] text-graphite">
                  Select hostel to manage
                </label>
                <div className="mt-2 rounded-3xl border border-navy/10 bg-cream px-4 py-3">
                  <select
                    id="hostel"
                    value={selectedHostelId}
                    onChange={(event) => setSelectedHostelId(event.target.value)}
                    className="w-full bg-transparent text-sm text-navy outline-none"
                  >
                    {hostels.map((hostel) => (
                      <option key={hostel.id} value={hostel.id}>
                        {hostel.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              <div className="space-y-2">
                <label htmlFor="username" className="text-xs font-bold uppercase tracking-[0.24em] text-graphite">
                  Username
                </label>
                <div className="flex items-center gap-3 rounded-3xl border border-navy/10 bg-cream px-4 py-3">
                  <Icon name="UserCircleIcon" size={20} className="text-navy" />
                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="your-username"
                    className="w-full bg-transparent text-sm text-navy outline-none placeholder:text-graphite"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className="text-xs font-bold uppercase tracking-[0.24em] text-graphite">
                  Password
                </label>
                <div className="flex items-center gap-3 rounded-3xl border border-navy/10 bg-cream px-4 py-3">
                  <Icon name="LockClosedIcon" size={20} className="text-navy" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-transparent text-sm text-navy outline-none placeholder:text-graphite"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="text-graphite/80 text-xs font-semibold"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-3xl bg-navy px-5 py-3 text-sm font-bold uppercase tracking-[0.24em] text-white transition hover:bg-navy-mid"
              >
                Sign In
              </button>
            </form>
            {errorMessage ? (
              <p className="mt-4 text-sm text-red-600">{errorMessage}</p>
            ) : null}

            <div className="mt-8 rounded-3xl border border-navy/10 bg-navy/5 p-5 text-sm text-graphite">
              <p className="mb-3 text-xs uppercase tracking-[0.24em] text-teal">Demo credentials</p>
              {selectedRole === 'super' ? (
                <p>
                  Super admin — username: <code className="rounded bg-white/90 px-1 py-0.5 text-xs">super</code> / password:{' '}
                  <code className="rounded bg-white/90 px-1 py-0.5 text-xs">super123</code>
                </p>
              ) : (
                <>
                  <p>
                    Hostel admin — username: <code className="rounded bg-white/90 px-1 py-0.5 text-xs">hostel</code> / password:{' '}
                    <code className="rounded bg-white/90 px-1 py-0.5 text-xs">hostel123</code>
                  </p>
                  <p className="mt-3 text-sm text-graphite/80">Managing: {hostels.find((hostel) => hostel.id === selectedHostelId)?.name ?? 'Select a hostel'}</p>
                </>
              )}
            </div>
          </section>

          <aside className="rounded-[2rem] bg-navy p-8 text-white shadow-navy-lg border border-white/10">
            <div className="flex items-center gap-3 rounded-3xl bg-white/10 p-4">
              <Icon name="ShieldCheckIcon" size={20} className="text-ochre" />
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-ochre">Secure access</p>
                <p className="font-semibold">Access your listing dashboard</p>
              </div>
            </div>
            <div className="mt-6 space-y-4 text-sm text-white/80">
              <p>Update your hostel details, manage reports, and keep listings accurate for students.</p>
              <p>No account is required to view student rooms, but the admin portal protects listing controls.</p>
            </div>
            <div className="mt-6 rounded-3xl bg-white/10 p-4 text-sm">
              <p className="font-semibold text-white">Need help?</p>
              <p className="text-white/70">Reach out to your platform team if you do not have an admin account.</p>
            </div>
          </aside>
        </div>

        <div className="mt-8 flex flex-col gap-3 rounded-3xl border border-navy/10 bg-white/90 p-5 text-xs text-graphite">
          <p>Admin accounts are issued by the platform team.</p>
          <Link href="/info#contact" className="text-navy font-semibold">
            Contact us
          </Link>
        </div>
      </div>
    </main>
  );
}
