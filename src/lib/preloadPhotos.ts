import { resolvePhotoById } from '@/hooks/usePhotos';

const preloadedUrls = new Set<string>();

function preloadUrl(src: string): Promise<void> {
  if (!src || preloadedUrls.has(src) || typeof window === 'undefined') {
    return Promise.resolve();
  }
  preloadedUrls.add(src);
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}

/**
 * Preloads responsive WebP variants for the specified photo IDs without throwing on error.
 */
export async function preloadPhotos(
  ids: readonly string[],
  targetWidth = 960,
): Promise<void> {
  const urls: string[] = [];

  for (const id of ids) {
    const photo = resolvePhotoById(id);
    if (!photo) continue;
    const chosen =
      photo.variants.find((v) => v.width >= targetWidth) ??
      photo.variants[photo.variants.length - 1];
    if (chosen) urls.push(chosen.src);
  }

  await Promise.allSettled(urls.map((src) => preloadUrl(src)));
}
