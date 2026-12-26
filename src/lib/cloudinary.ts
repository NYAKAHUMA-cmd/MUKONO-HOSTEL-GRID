const CLOUDINARY_FOLDER = 'mukono_hostel_grid';

/**
 * Uploads an image to Cloudinary using an unsigned upload preset and returns its secure URL.
 * Configuration comes from NEXT_PUBLIC_* so the upload can run straight from the browser.
 */
export async function uploadFileToCloudinary(file: File): Promise<string> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error(
      'Cloudinary is not configured. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET.',
    );
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);
  formData.append('folder', CLOUDINARY_FOLDER);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/upload`, {
    method: 'POST',
    body: formData,
  });

  const json = await response.json();
  if (!response.ok) {
    throw new Error(json.error?.message || 'Cloudinary upload failed.');
  }

  return json.secure_url as string;
}
