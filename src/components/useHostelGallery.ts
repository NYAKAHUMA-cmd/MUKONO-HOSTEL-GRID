'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { getFirestoreDb } from '../lib/firebase';

export interface HostelPhotoItem {
  id: string;
  src: string;
  alt: string;
}

export interface UseHostelGalleryResult {
  photos: HostelPhotoItem[] | null;
  loading: boolean;
  error: string;
  hasRemoteGallery: boolean;
}

export function useHostelGallery(hostelId: string): UseHostelGalleryResult {
  const [photos, setPhotos] = useState<HostelPhotoItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hasRemoteGallery, setHasRemoteGallery] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadGallery() {
      setLoading(true);
      setError('');
      setPhotos(null);
      setHasRemoteGallery(false);

      try {
        const snapshot = await getDoc(doc(getFirestoreDb(), 'hostel_galleries', hostelId));
        if (snapshot.exists()) {
          const data = snapshot.data();
          if (data && Array.isArray(data.photoGallery)) {
            if (isMounted) {
              setPhotos(data.photoGallery as HostelPhotoItem[]);
              setHasRemoteGallery(true);
            }
          } else if (isMounted) {
            setPhotos([]);
            setHasRemoteGallery(true);
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Unable to load remote gallery.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    if (hostelId) {
      loadGallery();
    } else {
      setLoading(false);
      setPhotos(null);
      setHasRemoteGallery(false);
    }

    return () => {
      isMounted = false;
    };
  }, [hostelId]);

  return { photos, loading, error, hasRemoteGallery };
}
