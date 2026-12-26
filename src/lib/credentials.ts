/** Derives a stable admin username from a hostel name, e.g. "Alpha Hostel" -> "alphahostel_admin". */
export function generateUsername(hostelName: string): string {
  const normalized = hostelName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
  return normalized ? `${normalized}_admin` : 'hostel_admin';
}

/**
 * Generates a starter password for a newly created hostel admin.
 * Note: Math.random is not cryptographically secure and the space is 4 digits.
 */
export function generatePassword(): string {
  return `mhg${Math.floor(1000 + Math.random() * 9000)}`;
}
