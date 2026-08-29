'use client';

import { useEffect, useState } from 'react';
// Removed Firestore imports as they are no longer needed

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

        const res = await fetch(`/api/hostels/${encodeURIComponent(hostelId)}`);
        if (!isMounted) return;
        if (!res.ok) {
          setError(`Failed to load gallery: ${res.status}`);
          setPhotos([]);
          setHasRemoteGallery(false);
        } else {
          const data = await res.json();
          const photosArr = Array.isArray(data.photos)
            ? data.photos.map((p: any, idx: number) => ({ id: `${hostelId}-p${idx + 1}`, src: p, alt: '' }))
            : [];
          setPhotos(photosArr as HostelPhotoItem[]);
          setHasRemoteGallery(photosArr.length > 0);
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

    void loadGallery();

    return () => {
      isMounted = false;
    };
  }, [hostelId]);

  return { photos, loading, error, hasRemoteGallery };
}
