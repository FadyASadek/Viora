import { getImage } from 'astro:assets';
import { getPhotoAsset } from '@/lib/images';

export interface ResolvedPhoto {
  key: string;
  src: string;
  srcSet: string;
  fullSrc: string;
  width: number;
  height: number;
}

const photoCache = new Map<string, Promise<ResolvedPhoto | null>>();

export async function resolvePhoto(key: string): Promise<ResolvedPhoto | null> {
  const existing = photoCache.get(key);
  if (existing) return existing;

  const task = (async (): Promise<ResolvedPhoto | null> => {
    const asset = getPhotoAsset(key);
    if (!asset) return null;

    const [w400, w800, w1200, w1600] = await Promise.all([
      getImage({ src: asset, width: 400, format: 'webp', quality: 80 }),
      getImage({ src: asset, width: 800, format: 'webp', quality: 82 }),
      getImage({ src: asset, width: 1200, format: 'webp', quality: 82 }),
      getImage({ src: asset, width: 1600, format: 'webp', quality: 84 }),
    ]);

    return {
      key,
      src: w800.src,
      srcSet: `${w400.src} 400w, ${w800.src} 800w, ${w1200.src} 1200w, ${w1600.src} 1600w`,
      fullSrc: w1600.src,
      width: Number(w800.attributes.width ?? asset.width),
      height: Number(w800.attributes.height ?? asset.height),
    };
  })();

  photoCache.set(key, task);
  return task;
}

export async function resolvePhotoMap(keys: string[]): Promise<Record<string, ResolvedPhoto>> {
  const unique = Array.from(new Set(keys));
  const entries = await Promise.all(
    unique.map(async (key) => [key, await resolvePhoto(key)] as const),
  );
  const out: Record<string, ResolvedPhoto> = {};
  for (const [key, photo] of entries) {
    if (photo) out[key] = photo;
  }
  return out;
}
