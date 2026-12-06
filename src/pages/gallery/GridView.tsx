import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button, GlassCard, SmartImage } from '@/components/ui';
import { GALLERY_COPY } from '@/content/gallery';
import type { CuratedPhoto } from '@/content/photos.types';
import { useReducedMotion } from '@/hooks';
import { cn } from '@/lib/cn';

export interface GridViewProps {
  photos: readonly CuratedPhoto[];
  favoriteIds: readonly string[];
  onOpenLightbox: (photo: CuratedPhoto) => void;
  onToggleFavorite: (photoId: string) => void;
}

const INITIAL_BATCH = 24;
const BATCH_STEP = 24;

/**
 * Progressive-loaded CSS masonry layout with animated layout transitions and hover/tap lift.
 */
export function GridView({
  photos,
  favoriteIds,
  onOpenLightbox,
  onToggleFavorite,
}: GridViewProps) {
  const reducedMotion = useReducedMotion();
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const visiblePhotos = photos.slice(0, visibleCount);
  const hasMore = visibleCount < photos.length;

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(photos.length, prev + BATCH_STEP));
        }
      },
      { rootMargin: '240px' },
    );
    obs.observe(sentinel);
    return () => {
      obs.disconnect();
    };
  }, [hasMore, photos.length]);

  return (
    <div className="space-y-6">
      <div className="columns-2 gap-3.5 sm:columns-3 lg:columns-4 lg:gap-4">
        {visiblePhotos.map((photo) => {
          const isFav = favoriteIds.includes(photo.id);
          return (
            <motion.div
              key={photo.id}
              layout={!reducedMotion}
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.35, ease: [0.22, 1, 0.36, 1] }}
              whileHover={reducedMotion ? undefined : { y: -4 }}
              whileTap={reducedMotion ? undefined : { scale: 0.98 }}
              className="mb-3.5 break-inside-avoid lg:mb-4"
            >
              <GlassCard
                padding="none"
                glow={isFav ? 'rose' : 'none'}
                className="group relative overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => onOpenLightbox(photo)}
                  className="block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-warm-gold"
                >
                  <SmartImage
                    photo={photo}
                    sizes="(max-width: 640px) 46vw, (max-width: 1024px) 31vw, 23vw"
                    className="w-full"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-midnight/85 via-midnight/35 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <p className="line-clamp-2 text-xs text-champagne">{photo.caption}</p>
                  </div>
                </button>

                <button
                  type="button"
                  aria-label={
                    isFav
                      ? GALLERY_COPY.polaroid.unfavoriteAriaLabel
                      : GALLERY_COPY.polaroid.favoriteAriaLabel
                  }
                  onClick={() => onToggleFavorite(photo.id)}
                  className="absolute top-2.5 right-2.5 z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-champagne/25 bg-midnight/75 backdrop-blur-md transition-transform hover:scale-110 active:scale-90"
                >
                  <Heart
                    className={cn(
                      'h-4 w-4 transition-colors',
                      isFav ? 'fill-aurora-magenta text-aurora-magenta' : 'text-champagne',
                    )}
                  />
                </button>
              </GlassCard>
            </motion.div>
          );
        })}
      </div>

      {hasMore ? (
        <div ref={sentinelRef} className="flex justify-center pt-2">
          <Button
            size="sm"
            variant="glass"
            onClick={() =>
              setVisibleCount((prev) => Math.min(photos.length, prev + BATCH_STEP))
            }
          >
            {GALLERY_COPY.loadMoreCta}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
