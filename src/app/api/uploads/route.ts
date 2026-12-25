import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { requireAdmin } from '../../../lib/requireAdmin';
import { isBlobStoreConfigured } from '../../../lib/dataStore';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

export const runtime = 'nodejs';

/** Uploads a listing photo to Vercel Blob and returns its public URL. */
export async function POST(request: Request) {
  const guard = await requireAdmin();
  if ('response' in guard) return guard.response;

  if (!isBlobStoreConfigured()) {
    return NextResponse.json({ error: 'Blob storage is not configured.' }, { status: 500 });
  }

  const form = await request.formData();
  const file = form.get('file');

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file received.' }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json({ error: 'Please upload a JPG, PNG or WebP image.' }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'Image must be 5MB or smaller.' }, { status: 400 });
  }

  const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-').slice(-40);
  const pathname = `images/${Date.now()}-${safeName || 'photo.jpg'}`;

  try {
    const blob = await put(pathname, file, {
      access: 'public',
      contentType: file.type,
      addRandomSuffix: false,
    });

    return NextResponse.json({ url: blob.url }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Upload failed.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
