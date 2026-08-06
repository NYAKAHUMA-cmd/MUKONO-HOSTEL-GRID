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
  const image = photos?.[0] ?? { id: `${hostelId}-fallback`, src: fallbackSrc, alt: fallbackAlt };

  return (
    <AppImage
      src={image.src}
      alt={image.alt}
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
  const gallery = photos?.length ? photos : fallbackPhotos;

  return (
    <div className="flex items-center gap-2">
      {gallery.map((photo) => (
        <div key={photo.id} className="h-16 w-16 overflow-hidden rounded-3xl bg-navy/5">
          <AppImage src={photo.src} alt={photo.alt} fill className="object-cover" />
        </div>
      ))}
    </div>
  );
}
