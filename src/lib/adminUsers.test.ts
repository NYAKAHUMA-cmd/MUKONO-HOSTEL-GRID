import { compare } from 'bcryptjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createAdminUser, findAdminUser } from './adminUsers';
import { documents } from './dataStore';

const originalBlobStoreId = process.env.BLOB_STORE_ID;
const originalBlobToken = process.env.BLOB_READ_WRITE_TOKEN;
const originalAdminSecret = process.env.ADMIN_SESSION_SECRET;

describe('adminUsers', () => {
  beforeEach(() => {
    delete process.env.BLOB_STORE_ID;
    delete process.env.BLOB_READ_WRITE_TOKEN;
    process.env.ADMIN_SESSION_SECRET = 'test-admin-storage-secret';
  });

  afterEach(() => {
    if (originalBlobStoreId === undefined) delete process.env.BLOB_STORE_ID;
    else process.env.BLOB_STORE_ID = originalBlobStoreId;
    if (originalBlobToken === undefined) delete process.env.BLOB_READ_WRITE_TOKEN;
    else process.env.BLOB_READ_WRITE_TOKEN = originalBlobToken;
    if (originalAdminSecret === undefined) delete process.env.ADMIN_SESSION_SECRET;
    else process.env.ADMIN_SESSION_SECRET = originalAdminSecret;
  });

  it('stores created credentials as a hash and preserves the hostel scope', async () => {
    const username = `test-admin-${Date.now()}`;
    const password = 'unique-test-password-2026';
    const created = await createAdminUser({
      username,
      password,
      role: 'hostel_admin',
      hostelId: 'h-test',
    });

    expect(created.passwordHash).not.toBe(password);
    expect(await compare(password, created.passwordHash)).toBe(true);
    expect(JSON.stringify(await documents.admins.read())).not.toContain(password);
    await expect(findAdminUser(username)).resolves.toMatchObject({
      username,
      role: 'hostel_admin',
      hostelId: 'h-test',
    });
  });
});
