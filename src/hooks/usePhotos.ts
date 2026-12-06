import { useMemo } from 'react';
import type { ChapterId } from '@/app/chapters';
import { PHOTO_OVERRIDES } from '@/content/photo-overrides';
import { CURATED_PHOTOS, CURATED_SELECTIONS } from '@/content/photos.curated';
import { GENERATED_PHOTOS, type GeneratedPhoto } from '@/content/photos.generated';
import type { CuratedPhoto, PhotoCategory, PhotoRole } from '@/content/photos.types';

const generatedById = new Map<string, GeneratedPhoto>(
  GENERATED_PHOTOS.map((photo) => [photo.id, photo]),
);

const curatedById = new Map(CURATED_PHOTOS.map((entry) => [entry.id, entry]));

const excludedSet = new Set(PHOTO_OVERRIDES.excludedIds);
const pinnedSet = new Set(PHOTO_OVERRIDES.pinnedIds);
const timelineSet = new Set(CURATED_SELECTIONS.timelineIds);
const memorySet = new Set(CURATED_SELECTIONS.memoryGameIds);

const coverChapterByPhotoId = new Map<string, ChapterId>();
for (const [chapterId, photoId] of Object.entries(CURATED_SELECTIONS.chapterCovers)) {
  if (photoId) {
    coverChapterByPhotoId.set(photoId, chapterId as ChapterId);
  }
}

function buildCuratedRecord(base: GeneratedPhoto): CuratedPhoto {
  const entry = curatedById.get(base.id);
  const roles: PhotoRole[] = [];
  const heroId = PHOTO_OVERRIDES.heroOverrideId ?? CURATED_SELECTIONS.heroId;

  if (base.id === heroId) roles.push('hero');
  const coverChapter = coverChapterByPhotoId.get(base.id);
  if (coverChapter) roles.push('cover');
  if (CURATED_SELECTIONS.galleryIds.includes(base.id) || pinnedSet.has(base.id)) {
    roles.push('gallery');
  }
  if (timelineSet.has(base.id)) roles.push('timeline');
  if (memorySet.has(base.id)) roles.push('memory');

  return {
    ...base,
    category: entry?.category ?? 'her',
    quality: entry?.quality ?? 4,
    moodTags: entry?.moodTags ?? ['pinned'],
    focalPoint: PHOTO_OVERRIDES.focalOverrides[base.id] ?? entry?.focalPoint ?? { x: 50, y: 40 },
    heroCandidate: entry?.heroCandidate ?? false,
    caption: PHOTO_OVERRIDES.captionOverrides[base.id] ?? entry?.caption ?? 'A quiet moment kept in starlight.',
    roles,
    coverForChapter: coverChapter,
  };
}

function buildResolvedCollection(): readonly CuratedPhoto[] {
  const orderedIds = Array.from(
    new Set([
      ...CURATED_PHOTOS.map((entry) => entry.id),
      ...PHOTO_OVERRIDES.pinnedIds,
    ]),
  );

  const list: CuratedPhoto[] = [];
  for (const id of orderedIds) {
    if (excludedSet.has(id)) continue;
    const base = generatedById.get(id);
    if (!base) continue;
    list.push(buildCuratedRecord(base));
  }

  // Graceful fallback if overrides excluded everything or curated list is empty
  if (list.length === 0) {
    for (const base of GENERATED_PHOTOS) {
      if (!excludedSet.has(base.id)) {
        list.push(buildCuratedRecord(base));
      }
    }
  }

  return list;
}

const RESOLVED_PHOTOS = buildResolvedCollection();
const resolvedById = new Map<string, CuratedPhoto>(
  RESOLVED_PHOTOS.map((photo) => [photo.id, photo]),
);

function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const copy = [...items];
  let state = (Math.floor(seed) || 1) >>> 0;
  for (let i = copy.length - 1; i > 0; i--) {
    state = (1664525 * state + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = copy[i];
    const swap = copy[j];
    if (tmp !== undefined && swap !== undefined) {
      copy[i] = swap;
      copy[j] = tmp;
    }
  }
  return copy;
}

export interface UsePhotosResult {
  all: () => readonly CuratedPhoto[];
  hero: () => CuratedPhoto | undefined;
  forChapter: (id: ChapterId) => CuratedPhoto | undefined;
  her: () => readonly CuratedPhoto[];
  couple: () => readonly CuratedPhoto[];
  scenic: () => readonly CuratedPhoto[];
  detail: () => readonly CuratedPhoto[];
  gallery: () => readonly CuratedPhoto[];
  timeline: () => readonly CuratedPhoto[];
  memoryGame: () => readonly CuratedPhoto[];
  byCategory: (category: PhotoCategory) => readonly CuratedPhoto[];
  random: (n: number, seed?: number) => readonly CuratedPhoto[];
  byId: (id: string) => CuratedPhoto | undefined;
}

/**
 * Resolves a photo by ID from curated photos or raw generated manifest (respecting exclusions).
 */
export function resolvePhotoById(id: string): CuratedPhoto | undefined {
  if (excludedSet.has(id)) return undefined;
  const curated = resolvedById.get(id);
  if (curated) return curated;
  const generated = generatedById.get(id);
  return generated ? buildCuratedRecord(generated) : undefined;
}

/**
 * Provides typed selectors for curated photos, chapter covers, timeline, and memory games.
 */
export function usePhotos(): UsePhotosResult {
  return useMemo(() => {
    const heroPhoto = (): CuratedPhoto | undefined => {
      const preferredId = PHOTO_OVERRIDES.heroOverrideId ?? CURATED_SELECTIONS.heroId;
      return (
        resolvePhotoById(preferredId) ??
        RESOLVED_PHOTOS.find((p) => p.heroCandidate) ??
        RESOLVED_PHOTOS[0]
      );
    };

    const forChapter = (id: ChapterId): CuratedPhoto | undefined => {
      const coverId = CURATED_SELECTIONS.chapterCovers[id];
      if (coverId) {
        const match = resolvePhotoById(coverId);
        if (match) return match;
      }
      return heroPhoto();
    };

    const byCategory = (category: PhotoCategory): readonly CuratedPhoto[] =>
      RESOLVED_PHOTOS.filter((p) => p.category === category);

    return {
      all: () => RESOLVED_PHOTOS,
      hero: heroPhoto,
      forChapter,
      her: () => byCategory('her'),
      couple: () => byCategory('couple'),
      scenic: () => byCategory('scenic'),
      detail: () => byCategory('detail'),
      gallery: () => RESOLVED_PHOTOS.filter((p) => p.roles.includes('gallery')),
      timeline: () =>
        CURATED_SELECTIONS.timelineIds
          .map((id) => resolvePhotoById(id))
          .filter((p): p is CuratedPhoto => p !== undefined),
      memoryGame: () =>
        CURATED_SELECTIONS.memoryGameIds
          .map((id) => resolvePhotoById(id))
          .filter((p): p is CuratedPhoto => p !== undefined),
      byCategory,
      random: (n: number, seed = 20261207) =>
        seededShuffle(RESOLVED_PHOTOS, seed).slice(0, Math.max(0, n)),
      byId: resolvePhotoById,
    };
  }, []);
}
