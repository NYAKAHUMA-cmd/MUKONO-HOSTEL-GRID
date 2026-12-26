import { createHmac, timingSafeEqual } from 'node:crypto';

export type AdminRole2 = 'hostel_admin' | 'super_admin';

export interface AdminSession {
  role: AdminRole2;
  hostelId?: string;
  /** Unix seconds. */
  exp: number;
}

export const SESSION_TTL_SECONDS = 60 * 60 * 8;

function getSecret(): string {
  return process.env.ADMIN_SESSION_SECRET ?? '';
}

function signPayload(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

/**
 * Builds a signed, tamper-evident session token.
 * Returns null when no secret is configured, which makes callers fail closed.
 */
export function createSessionToken(
  session: { role: AdminRole2; hostelId?: string },
  ttlSeconds: number = SESSION_TTL_SECONDS,
): string | null {
  const secret = getSecret();
  if (!secret) return null;

  const payload: AdminSession = {
    ...session,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };

  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${encoded}.${signPayload(encoded, secret)}`;
}

/** Verifies signature, shape and expiry. Returns null on any failure. */
export function verifySessionToken(token: string | undefined | null, nowMs: number = Date.now()): AdminSession | null {
  const secret = getSecret();
  if (!secret || !token) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  const expected = Buffer.from(signPayload(encoded, secret));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return null;
  }

  let parsed: AdminSession;
  try {
    parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString()) as AdminSession;
  } catch {
    return null;
  }

  if (parsed?.role !== 'hostel_admin' && parsed?.role !== 'super_admin') return null;
  if (typeof parsed.exp !== 'number' || parsed.exp * 1000 <= nowMs) return null;
  if (parsed.hostelId !== undefined && typeof parsed.hostelId !== 'string') return null;
  if (parsed.role === 'hostel_admin' && !parsed.hostelId) return null;

  return parsed;
}
