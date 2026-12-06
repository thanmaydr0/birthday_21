import { ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { IconButton, SmartImage } from '@/components/ui';
import { GALLERY_COPY } from '@/content/gallery';
import type { CuratedPhoto } from '@/content/photos.types';
import { audioEngine } from '@/lib/audio';
import { cn } from '@/lib/cn';

export interface FilmStripViewProps {
  photos: readonly CuratedPhoto[];
  favoriteIds: readonly string[];
  onOpenLightbox: (photo: CuratedPhoto) => void;
  onToggleFavorite: (photoId: string) => void;
}

const SPROCKET_COUNT = 8;

/**
 * Horizontal 35mm cinematic film strip with snap scrolling, sprockets, and synchronized dateline.
 */
export function FilmStripView({
  photos,
  favoriteIds,
  onOpenLightbox,
  onToggleFavorite,
}: FilmStripViewProps) {
  const stripRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = useCallback(() => {
    const el = stripRef.current;
    if (!el || photos.length === 0) return;
    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
    const ratio = el.scrollLeft / maxScroll;
    const idx = Math.round(ratio * (photos.length - 1));
    setActiveIndex(Math.max(0, Math.min(photos.length - 1, idx)));
  }, [photos.length]);

  const safeIndex = Math.min(activeIndex, Math.max(0, photos.length - 1));

  const scrollToFrame = (index: number) => {
    const el = stripRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(photos.length - 1, index));
    const child = el.children[clamped] as HTMLElement | undefined;
    if (child) {
      child.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
    setActiveIndex(clamped);
    audioEngine.playSfx('pop');
  };

  const activePhoto = photos[safeIndex] ?? photos[0];

  return (
    <div className="space-y-4">
      {/* 35mm Film Strip Shell */}
      <div className="relative overflow-hidden rounded-3xl border border-champagne/20 bg-[#07040E]/90 py-4 shadow-glass">
        <div
          ref={stripRef}
          onScroll={handleScroll}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 sm:gap-6 sm:px-10"
        >
          {photos.map((photo, idx) => {
            const isFav = favoriteIds.includes(photo.id);
            return (
              <div
                key={photo.id}
                className="relative flex w-[76vw] max-w-[330px] shrink-0 snap-center flex-col rounded-2xl border border-champagne/15 bg-midnight p-2.5"
              >
                {/* Top sprocket perforations */}
                <div aria-hidden="true" className="mb-2 flex justify-between px-1">
                  {Array.from({ length: SPROCKET_COUNT }).map((_, sIdx) => (
                    <span
                      key={sIdx}
                      className="h-2 w-3.5 rounded-[2px] bg-champagne/18"
                    />
                  ))}
                </div>

                <div className="relative overflow-hidden rounded-lg">
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(photo)}
                    className="block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-warm-gold"
                  >
                    <SmartImage
                      photo={photo}
                      aspectRatio={1.1}
                      sizes="(max-width: 640px) 76vw, 320px"
                      className="w-full"
                    />
                  </button>
                  <button
                    type="button"
                    aria-label={
                      isFav
                        ? GALLERY_COPY.polaroid.unfavoriteAriaLabel
                        : GALLERY_COPY.polaroid.favoriteAriaLabel
                    }
                    onClick={() => onToggleFavorite(photo.id)}
                    className="absolute top-2.5 right-2.5 z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-champagne/25 bg-midnight/80 backdrop-blur-md"
                  >
                    <Heart
                      className={cn(
                        'h-4 w-4 transition-colors',
                        isFav ? 'fill-aurora-magenta text-aurora-magenta' : 'text-champagne',
                      )}
                    />
                  </button>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
                  <span className="font-mono text-[10px] tracking-widest text-warm-gold">
                    #{String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-mono text-[10px] text-ink-muted">
                    {photo.dateTaken.slice(0, 10)}
                  </span>
                </div>

                {/* Bottom sprocket perforations */}
                <div aria-hidden="true" className="mt-2 flex justify-between px-1">
                  {Array.from({ length: SPROCKET_COUNT }).map((_, sIdx) => (
                    <span
                      key={sIdx}
                      className="h-2 w-3.5 rounded-[2px] bg-champagne/18"
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dateline & Controls */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-champagne/15 bg-deep-plum/55 px-4 py-3 backdrop-blur-md sm:flex-row">
        <div className="flex items-center gap-2">
          <IconButton
            icon={<ChevronLeft className="h-4 w-4" />}
            label={GALLERY_COPY.filmstrip.prevFrameLabel}
            size="sm"
            disabled={safeIndex <= 0}
            onClick={() => scrollToFrame(safeIndex - 1)}
          />
          <IconButton
            icon={<ChevronRight className="h-4 w-4" />}
            label={GALLERY_COPY.filmstrip.nextFrameLabel}
            size="sm"
            disabled={safeIndex >= photos.length - 1}
            onClick={() => scrollToFrame(safeIndex + 1)}
          />
          <span className="ml-1 font-mono text-xs text-warm-gold">
            {GALLERY_COPY.filmstrip.frameCounterLabel} {String(safeIndex + 1).padStart(2, '0')} /{' '}
            {String(photos.length).padStart(2, '0')}
          </span>
        </div>

        {activePhoto ? (
          <p className="font-hand text-center text-xl text-champagne sm:text-right">
            {activePhoto.dateTaken.slice(0, 10)} — {activePhoto.caption}
          </p>
        ) : null}
      </div>
    </div>
  );
}
