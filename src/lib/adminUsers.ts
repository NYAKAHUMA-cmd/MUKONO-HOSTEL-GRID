import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { hash } from 'bcryptjs';
import { documents } from './dataStore';
import type { AdminRole2 } from './sessionToken';

export interface AdminUser {
  username: string;
  passwordHash: string;
  role: AdminRole2;
  hostelId?: string;
}

type NewAdminUser = Omit<AdminUser, 'passwordHash'> & { password: string };
interface EncryptedAdminUsers {
  version: 1;
  iv: string;
  authTag: string;
  ciphertext: string;
}

function getEncryptionKey(): Buffer {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    throw new Error('ADMIN_SESSION_SECRET must be configured to store admin accounts.');
  }
  return createHash('sha256').update(secret).digest();
}

function encryptAdminUsers(users: AdminUser[]): EncryptedAdminUsers {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', getEncryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(users), 'utf8'), cipher.final()]);
  return {
    version: 1,
    iv: iv.toString('base64'),
    authTag: cipher.getAuthTag().toString('base64'),
    ciphertext: ciphertext.toString('base64'),
  };
}

function decryptAdminUsers(value: unknown): AdminUser[] {
  if (!value) return [];
  if (typeof value !== 'object' || !('version' in value) || value.version !== 1) {
    throw new Error('Stored admin accounts have an invalid format.');
  }

  const encrypted = value as EncryptedAdminUsers;
  const decipher = createDecipheriv('aes-256-gcm', getEncryptionKey(), Buffer.from(encrypted.iv, 'base64'));
  decipher.setAuthTag(Buffer.from(encrypted.authTag, 'base64'));
  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(encrypted.ciphertext, 'base64')),
    decipher.final(),
  ]).toString('utf8');
  return JSON.parse(plaintext) as AdminUser[];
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

export async function listAdminUsers(): Promise<AdminUser[]> {
  const stored = decryptAdminUsers(await documents.admins.read());
  return [...ADMIN_USERS, ...stored];
}

export async function findAdminUser(username: string): Promise<AdminUser | undefined> {
  const wanted = username.trim().toLowerCase();
  return (await listAdminUsers()).find((user) => user.username === wanted);
}

export async function createAdminUser(input: NewAdminUser): Promise<AdminUser> {
  const username = input.username.trim().toLowerCase();
  if (await findAdminUser(username)) {
    throw new Error('Username is already in use.');
  }

  const user: AdminUser = {
    username,
    passwordHash: await hash(input.password, 12),
    role: input.role,
    hostelId: input.hostelId,
  };
  const stored = decryptAdminUsers(await documents.admins.read());
  await documents.admins.write(encryptAdminUsers([...stored, user]));
  return user;
}
