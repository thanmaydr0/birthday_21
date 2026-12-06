export interface PhotoShowcaseCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  heroBadge: string;
  coverBadgePrefix: string;
  timelineBadge: string;
  memoryBadge: string;
  statsLabels: {
    kept: string;
    gallery: string;
    rejected: string;
    covers: string;
  };
  categoryLabels: {
    all: string;
    her: string;
    couple: string;
    scenic: string;
    detail: string;
  };
  emptyCategory: string;
  rejectedSectionTitle: string;
}

export const PHOTO_SHOWCASE_COPY: PhotoShowcaseCopy = {
  eyebrow: 'Curated Contact Sheet · Dev Only',
  title: 'The Stars We Kept',
  subtitle:
    'Every kept photo inspected for sharpness, expression, lighting, and duplicates — grouped by role and category.',
  heroBadge: 'Hero Portrait',
  coverBadgePrefix: 'Cover',
  timelineBadge: 'Timeline',
  memoryBadge: 'Memory',
  statsLabels: {
    kept: 'Curated Photos',
    gallery: 'Gallery Picks',
    rejected: 'Rejected / Dupes',
    covers: 'Chapter Covers',
  },
  categoryLabels: {
    all: 'All Kept',
    her: 'Her',
    couple: 'Couple',
    scenic: 'Scenic',
    detail: 'Detail',
  },
  emptyCategory: 'No photos in this category.',
  rejectedSectionTitle: 'Rejected & Near-Duplicate Log',
};
