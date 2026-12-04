import type { AdminRole2 } from './sessionToken';

export interface AdminUser {
  username: string;
  passwordHash: string;
  role: AdminRole2;
}

/**
 * Demo accounts. These stand in for a `users` table: the hashes are real bcrypt
 * digests, so the comparison path is genuine, but the list is hard-coded.
 * Passwords: super123 / hostel123.
 */
export const ADMIN_USERS: AdminUser[] = [
  {
    username: 'super',
    passwordHash: '$2b$10$38sRGqHHlgTyhJXzJbg4NeXJFKsRckEUIhVLE6K5XBXVF4nQzmM.a',
    role: 'super_admin',
  },
  {
    username: 'hostel',
    passwordHash: '$2b$10$mBhvDjqU0L66ytG68TQRoeyjSnqhAxLKuJtI/kxyLoHuKzH.yvE/6',
    role: 'hostel_admin',
  },
];

export function findAdminUser(username: string): AdminUser | undefined {
  const wanted = username.trim().toLowerCase();
  return ADMIN_USERS.find((user) => user.username === wanted);
}
