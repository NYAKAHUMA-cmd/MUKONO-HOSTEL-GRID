import Image from 'next/image';
import Icon from '../../../components/ui/AppIcon';
import type { Photo } from './types';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80';

interface PhotosTabProps {
  photos: Photo[];
  selectedFile: File | null;
  photoAlt: string;
  uploading: boolean;
  uploadError: string;
  onAltChange: (value: string) => void;
  onSelectFile: (file: File | null) => void;
  onUpload: () => void;
  onDeletePhoto: (id: string) => void;
}

export default function PhotosTab({
  photos,
  selectedFile,
  photoAlt,
  uploading,
  uploadError,
  onAltChange,
  onSelectFile,
  onUpload,
  onDeletePhoto,
}: PhotosTabProps) {
  return (
  <div className="space-y-6">
    <div className="rounded-3xl bg-white p-6 shadow-navy-sm border border-navy/5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display font-light text-navy text-xl">Photo Gallery</h2>
          <p className="text-graphite text-sm">Upload and manage photos for your hostel listing.</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="rounded-3xl border border-navy/10 bg-cream p-5">
          <p className="text-graphite text-sm mb-4">Upload a new image directly from your browser using Cloudinary unsigned uploads.</p>
          <div className="space-y-4">
            <label className="block text-xs font-bold uppercase tracking-[0.24em] text-graphite">Image file</label>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={(event) => onSelectFile(event.target.files?.[0] ?? null)}
              className="w-full rounded-3xl border border-navy/10 bg-white px-4 py-3 text-sm text-navy outline-none"
            />
            <p className="text-graphite text-xs">Accepted formats: JPG, PNG, WEBP. Max 5MB.</p>

            <label className="block text-xs font-bold uppercase tracking-[0.24em] text-graphite">Image caption</label>
            <input
              value={photoAlt}
              onChange={(event) => onAltChange(event.target.value)}
              placeholder="Describe this photo for students"
              className="w-full rounded-3xl border border-navy/10 bg-white px-4 py-3 text-sm text-navy outline-none"
            />

            {uploadError ? <p className="text-red-600 text-xs">{uploadError}</p> : null}

            <button
              type="button"
              onClick={onUpload}
              disabled={!selectedFile || uploading}
              className="w-full rounded-3xl bg-navy px-4 py-3 text-sm font-bold text-white transition hover:bg-navy-mid disabled:cursor-not-allowed disabled:bg-navy/40"
            >
              {uploading ? 'Uploading...' : 'Upload Photo'}
            </button>

            {selectedFile ? (
              <p className="text-graphite text-xs">Selected file: {selectedFile.name}</p>
            ) : (
              <p className="text-graphite text-xs">Choose an image to upload.</p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border border-navy/10 bg-white p-5">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="text-navy font-display font-light text-lg">Current gallery</h3>
                <p className="text-graphite text-sm">Your current listing photos appear here.</p>
              </div>
              <span className="rounded-full border border-teal/20 bg-teal/10 px-3 py-1 text-2xs font-bold uppercase tracking-[0.24em] text-teal">
                {photos.length} photos
              </span>
            </div>
            {photos.length === 0 ? (
              <p className="text-graphite text-sm">No gallery photos yet. Upload one to start.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {photos.map((photo) => (
                  <div key={photo.id} className="group overflow-hidden rounded-3xl border border-navy/10 bg-cream">
                    <div className="relative aspect-[4/3]">
                      <Image
                        src={photo.url || FALLBACK_IMAGE}
                        alt={photo.alt}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex flex-col gap-3 p-4">
                      <p className="text-sm font-semibold text-navy truncate">{photo.alt || 'Gallery photo'}</p>
                      <button
                        type="button"
                        onClick={() => onDeletePhoto(photo.id)}
                        className="self-start text-xs font-bold text-red-600 hover:text-red-700"
                      >
                        Delete photo
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  </div>

  );
}
