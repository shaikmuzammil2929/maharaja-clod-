export const CLOUDINARY_CLOUD_NAME =
  import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 's60ylkkk';
export const CLOUDINARY_UPLOAD_PRESET =
  import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'ml_default';

export async function uploadToCloudinary(file: File): Promise<{ url: string } | { error: string }> {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: formData,
    });

    const data = await res.json();
    if (!res.ok || !data.secure_url) {
      return { error: data?.error?.message || 'Cloudinary upload failed' };
    }
    return { url: data.secure_url as string };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Network error uploading to Cloudinary' };
  }
}
