import type { ChapterId } from '@/app/chapters';
import type { FocalPoint } from '@/content/photo-overrides';
import type { GeneratedPhoto } from '@/content/photos.generated';

export type PhotoCategory = 'her' | 'couple' | 'scenic' | 'detail';

export type PhotoRole = 'hero' | 'cover' | 'gallery' | 'timeline' | 'memory';

export interface CuratedPhotoEntry {
  id: string;
  category: PhotoCategory;
  quality: 1 | 2 | 3 | 4 | 5;
  moodTags: readonly string[];
  focalPoint: FocalPoint;
  heroCandidate: boolean;
  caption: string;
}

export interface CuratedSelections {
  heroId: string;
  chapterCovers: Partial<Record<ChapterId, string>>;
  galleryIds: readonly string[];
  timelineIds: readonly string[];
  memoryGameIds: readonly string[];
}

export interface CuratedPhoto extends GeneratedPhoto {
  category: PhotoCategory;
  quality: 1 | 2 | 3 | 4 | 5;
  moodTags: readonly string[];
  focalPoint: FocalPoint;
  heroCandidate: boolean;
  caption: string;
  roles: readonly PhotoRole[];
  coverForChapter?: ChapterId;
}
