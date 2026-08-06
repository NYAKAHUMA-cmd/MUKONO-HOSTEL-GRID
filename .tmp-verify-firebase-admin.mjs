import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = (process.env.FIREBASE_PRIVATE_KEY ?? '').replace(/\\n/g, '\n').replace(/^['\"]|['\"]$/g, '');

if (!projectId || !clientEmail || !privateKey) {
  console.error('MISSING_CREDS');
  process.exit(1);
}

if (!getApps().length) {
  initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });
}

const db = getFirestore();
const docRef = db.collection('hostels').doc('verify-admin-connect');

await docRef.set({ verifiedAt: new Date().toISOString(), source: 'admin-sdk-verification' });
console.log('WRITE_OK', docRef.id);
await docRef.delete();
console.log('DELETE_OK');
