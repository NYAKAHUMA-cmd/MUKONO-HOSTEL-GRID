'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore/lite';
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
    let refreshTimer: number | undefined;

    async function loadGallery() {
      if (!hostelId) {
        if (isMounted) {
          setLoading(false);
          setPhotos(null);
          setHasRemoteGallery(false);
        }
        return;
      }

      if (isMounted) {
        setLoading(true);
        setError('');
        setPhotos(null);
        setHasRemoteGallery(false);
      }

      try {
        const snapshot = await getDoc(doc(getFirestoreDb(), 'hostel_galleries', hostelId));
        if (!isMounted) return;

        if (snapshot.exists()) {
          const data = snapshot.data();
          if (data && Array.isArray(data.photoGallery)) {
            setPhotos(data.photoGallery as HostelPhotoItem[]);
            setHasRemoteGallery(true);
          } else {
            setPhotos([]);
            setHasRemoteGallery(true);
          }
        } else {
          setPhotos([]);
          setHasRemoteGallery(false);
        }
      } catch (err) {
        if (!isMounted) return;
        setError(err instanceof Error ? err.message : 'Unable to load remote gallery.');
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadGallery();
    refreshTimer = window.setInterval(() => {
      void loadGallery();
    }, 10000);

    return () => {
      isMounted = false;
      if (refreshTimer) {
        window.clearInterval(refreshTimer);
      }
    };
  }, [hostelId]);

  return { photos, loading, error, hasRemoteGallery };
}
