export type AdminRole = 'hostel_admin' | 'super_admin';

export interface AdminAuth {
  role: AdminRole;
  hostelId?: string;
}

export const ADMIN_AUTH_KEY = 'mukono-admin-auth';

export function getAdminAuth(): AdminAuth | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const raw = window.localStorage.getItem(ADMIN_AUTH_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as AdminAuth;
    if (parsed?.role === 'hostel_admin' || parsed?.role === 'super_admin') {
      return parsed;
    }
  } catch {
    return null;
  }

  return null;
}

export function isAdminAuthenticated() {
  return Boolean(getAdminAuth());
}

export function signInAdmin(role: AdminRole, hostelId?: string) {
  if (typeof window === 'undefined') {
    return;
  }

  const auth: AdminAuth = { role, hostelId };
  window.localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(auth));
}

export function signOutAdmin() {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem(ADMIN_AUTH_KEY);

  // Clear the signed server cookie too; failure here is not fatal for the UI.
  void fetch('/api/admin/session', { method: 'DELETE' }).catch(() => undefined);
}
