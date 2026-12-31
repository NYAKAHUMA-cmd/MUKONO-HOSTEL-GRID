import { get, list, put } from '@vercel/blob';

/**
 * Append-only JSON documents on Vercel Blob.
 *
 * Every write goes to a new pathname (a timestamp suffix) and a read resolves the newest one for
 * the collection. Overwriting a single pathname is eventually consistent on the CDN, which showed
 * up as a reload right after saving serving the previous body; a new pathname has no cached copy.
 *
 * Old versions are left in place rather than deleted, so there is a crude history.
 */
const HOTELS = 'state/hostels';
const INTERESTS = 'state/interests';
const REPORTS = 'state/reports';
const ADMINS = 'state/admins';
const fallbackState = globalThis as typeof globalThis & { __mukonoHostelGridDocuments?: Map<string, unknown> };
const fallbackDocuments = fallbackState.__mukonoHostelGridDocuments ?? new Map<string, unknown>();
fallbackState.__mukonoHostelGridDocuments = fallbackDocuments;

export function isBlobStoreConfigured(): boolean {
  return Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
}

async function readJson<T>(base: string): Promise<T | null> {
  if (!isBlobStoreConfigured()) {
    return (fallbackDocuments.get(base) as T | undefined) ?? null;
  }

  const { blobs } = await list({ prefix: `${base}-`, limit: 100 });
  if (!blobs.length) return null;

  const newest = [...blobs].sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime())[0];
  const result = await get(newest.pathname, { access: 'public' });
  if (!result) return null;

  const signed = result.blob.downloadUrl;
  const response = await fetch(`${signed}${signed.includes('?') ? '&' : '?'}v=${Date.now()}`, {
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new Error(`Unable to read stored document "${base}" (${response.status}).`);
  }

  const text = await response.text();
  return text ? (JSON.parse(text) as T) : null;
}

async function writeJson(base: string, value: unknown): Promise<void> {
  if (!isBlobStoreConfigured()) {
    fallbackDocuments.set(base, value);
    return;
  }

  await put(`${base}-${Date.now()}.json`, JSON.stringify(value), {
    access: 'public',
    contentType: 'application/json',
    addRandomSuffix: false,
  });
}

export const documents = {
  hostels: {
    read: () => readJson(HOTELS),
    write: (value: unknown) => writeJson(HOTELS, value),
  },
  interests: {
    read: () => readJson(INTERESTS),
    write: (value: unknown) => writeJson(INTERESTS, value),
  },
  reports: {
    read: () => readJson(REPORTS),
    write: (value: unknown) => writeJson(REPORTS, value),
  },
  admins: {
    read: () => readJson(ADMINS),
    write: (value: unknown) => writeJson(ADMINS, value),
  },
};
