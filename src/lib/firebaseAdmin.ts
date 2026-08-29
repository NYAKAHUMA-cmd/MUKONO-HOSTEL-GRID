import { applicationDefault, cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

type FirebaseServiceAccount = {
  project_id?: string;
  client_email?: string;
  private_key?: string;
};

function normalizePrivateKey(key?: string) {
  if (!key) return '';
  return key.replace(/\\n/g, '\n').replace(/^['"]|['"]$/g, '');
}

function getServiceAccountFromEnv(): FirebaseServiceAccount | null {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON || process.env.FIREBASE_SERVICE_ACCOUNT;

  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as FirebaseServiceAccount;
    return {
      project_id: parsed.project_id,
      client_email: parsed.client_email,
      private_key: parsed.private_key,
    };
  } catch {
    return null;
  }
}

function getAdminConfig() {
  const serviceAccount = getServiceAccountFromEnv();
  const projectId = process.env.FIREBASE_PROJECT_ID || serviceAccount?.project_id;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL || serviceAccount?.client_email;
  const privateKey = normalizePrivateKey(process.env.FIREBASE_PRIVATE_KEY || serviceAccount?.private_key);

  return { projectId, clientEmail, privateKey };
}

export function isFirebaseAdminConfigured() {
  const { projectId, clientEmail, privateKey } = getAdminConfig();

  return Boolean((projectId && clientEmail && privateKey) || process.env.GOOGLE_APPLICATION_CREDENTIALS);
}

export function getFirebaseAdminApp() {
  if (!getApps().length) {
    const { projectId, clientEmail, privateKey } = getAdminConfig();

    if (projectId && clientEmail && privateKey) {
      initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });
    } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      initializeApp({
        credential: applicationDefault(),
      });
    } else {
      throw new Error('Firebase Admin env vars are not configured. Provide FIREBASE_SERVICE_ACCOUNT_JSON, FIREBASE_PROJECT_ID/FIREBASE_CLIENT_EMAIL/FIREBASE_PRIVATE_KEY, or GOOGLE_APPLICATION_CREDENTIALS.');
    }
  }

  return getApps()[0];
}

export function getFirebaseAdminAuth() {
  return getAuth(getFirebaseAdminApp());
}
