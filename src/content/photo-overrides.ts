export interface FocalPoint {
  /** Horizontal percentage 0-100 */
  x: number;
  /** Vertical percentage 0-100 */
  y: number;
}

export interface PhotoOverrides {
  /** Photo IDs to force-include in the gallery even if auto-curation skipped them */
  pinnedIds: readonly string[];
  /** Photo IDs to completely hide across the entire site */
  excludedIds: readonly string[];
  /** Optional photo ID to force as the hero portrait */
  heroOverrideId?: string;
  /** Optional per-photo focal point overrides (0-100 percentages) */
  focalOverrides: Readonly<Record<string, FocalPoint>>;
  /** Optional per-photo caption overrides */
  captionOverrides: Readonly<Record<string, string>>;
}

export const PHOTO_OVERRIDES: PhotoOverrides = {
  pinnedIds: [],
  excludedIds: [],
  focalOverrides: {},
  captionOverrides: {},
};
