/** Derives a stable admin username from a hostel name, e.g. "Alpha Hostel" -> "alphahostel_admin". */
export function generateUsername(hostelName: string): string {
  const normalized = hostelName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
  return normalized ? `${normalized}_admin` : 'hostel_admin';
}

export function generatePassword(): string {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}
