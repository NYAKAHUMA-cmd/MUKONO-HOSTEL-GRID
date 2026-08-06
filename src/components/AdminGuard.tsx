'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { getAdminAuth, isAdminAuthenticated } from '../lib/adminAuth';

export default function AdminGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const auth = getAdminAuth();
    if (!auth || !isAdminAuthenticated()) {
      router.replace('/admin/login');
      return;
    }

    if (pathname?.startsWith('/admin/dashboard') && auth.role === 'super_admin') {
      router.replace('/admin/super');
      return;
    }

    if (pathname?.startsWith('/admin/super') && auth.role === 'hostel_admin') {
      router.replace('/admin/dashboard');
      return;
    }

    setAllowed(true);
  }, [pathname, router]);

  if (!allowed) {
    return null;
  }

  return <>{children}</>;
}
