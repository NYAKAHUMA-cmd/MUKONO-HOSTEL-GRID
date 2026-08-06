import { doc, getDoc, setDoc } from 'firebase/firestore/lite';
import { getFirestoreDb } from './firebase';

export interface HostelPhotoItem {
  id: string;
  src: string;
  alt: string;
}

const PHOTO_COLLECTION = 'hostel_galleries';

export async function fetchHostelPhotoGallery(hostelId: string): Promise<HostelPhotoItem[] | null> {
  const docRef = doc(getFirestoreDb(), PHOTO_COLLECTION, hostelId);
  const snapshot = await getDoc(docRef);

  if (!snapshot.exists()) {
    return null;
  }

  const data = snapshot.data();
  if (!data || !Array.isArray(data.photoGallery)) {
    return null;
  }

  return data.photoGallery as HostelPhotoItem[];
}

export async function saveHostelPhotoGallery(hostelId: string, photos: HostelPhotoItem[]): Promise<void> {
  const docRef = doc(getFirestoreDb(), PHOTO_COLLECTION, hostelId);
  await setDoc(docRef, { photoGallery: photos }, { merge: true });
}
