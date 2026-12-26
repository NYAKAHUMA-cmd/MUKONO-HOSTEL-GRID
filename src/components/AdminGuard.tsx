'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { signInAdmin, signOutAdmin } from '../lib/adminAuth';
import type { AdminRole2 } from '../lib/sessionToken';

/**
 * Gates admin pages on the signed server session, not on localStorage.
 * localStorage is kept only as the display cache for the current role.
 */
export default function AdminGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function check() {
      let role: AdminRole2 | null = null;
      let hostelId: string | undefined;

      try {
        const response = await fetch('/api/admin/session', { cache: 'no-store' });
        if (response.ok) {
          const body = (await response.json()) as { role?: AdminRole2; hostelId?: string | null };
          role = body.role ?? null;
          hostelId = body.hostelId ?? undefined;
        }
      } catch {
        role = null;
      }

      if (cancelled) return;

      if (!role) {
        signOutAdmin();
        router.replace('/admin/login');
        return;
      }

      signInAdmin(role, hostelId);

      if (pathname?.startsWith('/admin/dashboard') && role === 'super_admin') {
        router.replace('/admin/super');
        return;
      }

      if (pathname?.startsWith('/admin/super') && role === 'hostel_admin') {
        router.replace('/admin/dashboard');
        return;
      }

      setAllowed(true);
    }

    void check();

    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  if (!allowed) {
    return null;
  }

  return <>{children}</>;
}
