'use client';

import AppImage from './ui/AppImage';
import Icon from './ui/AppIcon';
import { useHostelGallery, type HostelPhotoItem } from './useHostelGallery';

export function HostelListingImage({
  hostelId,
  fallbackSrc,
  fallbackAlt,
}: {
  hostelId: string;
  fallbackSrc: string;
  fallbackAlt: string;
}) {
  const { photos } = useHostelGallery(hostelId);
  const image = Array.isArray(photos) && photos.length > 0
    ? photos[0]
    : { id: `${hostelId}-fallback`, src: fallbackSrc || '/assets/images/no_image.png', alt: fallbackAlt || 'Hostel listing image' };

  return (
    <AppImage
      src={image.src}
      alt={image.alt || fallbackAlt || 'Hostel listing image'}
      fill
      className="card-img object-cover"
    />
  );
}

export function HostelGalleryThumbnails({
  hostelId,
  fallbackPhotos,
}: {
  hostelId: string;
  fallbackPhotos: HostelPhotoItem[];
}) {
  const { photos } = useHostelGallery(hostelId);
  const gallery = Array.isArray(photos) && photos.length > 0 ? photos : Array.isArray(fallbackPhotos) ? fallbackPhotos : [];

  return (
    <div className="flex items-center gap-2">
      {gallery.map((photo, index) => (
        <div key={photo.id ?? `${hostelId}-thumb-${index}`} className="h-16 w-16 overflow-hidden rounded-3xl bg-navy/5">
          <AppImage
            src={photo?.src || '/assets/images/no_image.png'}
            alt={photo?.alt || 'Hostel gallery photo'}
            fill
            className="object-cover"
          />
        </div>
      ))}
    </div>
  );
}
