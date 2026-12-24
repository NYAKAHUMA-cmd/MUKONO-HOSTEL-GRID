/**
 * Env-only check, deliberately free of a firebase-admin import.
 *
 * firebase-admin pulls in `jose` (ESM), which the serverless runtime fails to `require`.
 * Keeping this check in its own module means a deployment with no Firebase configured never
 * loads the SDK at all, so the seed-data path stays clear of it.
 */
export function isFirebaseAdminConfigured(): boolean {
  const hasInlineCredentials =
    Boolean(process.env.FIREBASE_PROJECT_ID) &&
    Boolean(process.env.FIREBASE_CLIENT_EMAIL) &&
    Boolean(process.env.FIREBASE_PRIVATE_KEY);

  const hasServiceAccountJson = Boolean(
    process.env.FIREBASE_SERVICE_ACCOUNT_JSON || process.env.FIREBASE_SERVICE_ACCOUNT,
  );

  return (
    hasInlineCredentials ||
    hasServiceAccountJson ||
    Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS)
  );
}
