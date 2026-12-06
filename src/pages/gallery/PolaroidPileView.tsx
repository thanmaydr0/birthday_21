import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Maximize2, RotateCcw } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { Button, SmartImage } from '@/components/ui';
import { GALLERY_COPY } from '@/content/gallery';
import type { CuratedPhoto } from '@/content/photos.types';
import { useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';
import { cn } from '@/lib/cn';

export interface PolaroidPileViewProps {
  photos: readonly CuratedPhoto[];
  favoriteIds: readonly string[];
  onOpenLightbox: (photo: CuratedPhoto) => void;
  onToggleFavorite: (photoId: string) => void;
}

function seededAngle(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  return ((Math.abs(hash) % 15) - 7);
}

function PolaroidCard({
  photo,
  zIndex,
  isFavorite,
  pileRef,
  onBringToFront,
  onToggleFavorite,
  onOpenLightbox,
}: {
  photo: CuratedPhoto;
  zIndex: number;
  isFavorite: boolean;
  pileRef: React.RefObject<HTMLDivElement | null>;
  onBringToFront: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onOpenLightbox: (photo: CuratedPhoto) => void;
}) {
  const reducedMotion = useReducedMotion();
  const [flipped, setFlipped] = useState(false);
  const [bursting, setBursting] = useState(false);
  const tapTimerRef = useRef<number | null>(null);
  const draggedRef = useRef(false);
  const baseRotation = seededAngle(photo.id);

  const triggerFavoriteBurst = useCallback(() => {
    onToggleFavorite(photo.id);
    audioEngine.playSfx('sparkle');
    setBursting(true);
    window.setTimeout(() => setBursting(false), 700);
  }, [onToggleFavorite, photo.id]);

  const handleCardTap = () => {
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }

    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
      tapTimerRef.current = null;
      triggerFavoriteBurst();
      return;
    }

    tapTimerRef.current = window.setTimeout(() => {
      tapTimerRef.current = null;
      audioEngine.playSfx('paper');
      setFlipped((prev) => !prev);
    }, 230);
  };

  return (
    <motion.div
      data-cursor="drag"
      drag={!reducedMotion}
      dragConstraints={pileRef}
      dragMomentum={!reducedMotion}
      dragElastic={0.22}
      dragTransition={{ bounceStiffness: 190, bounceDamping: 22 }}
      initial={{ rotate: baseRotation }}
      whileDrag={{ scale: 1.05, rotate: 0, zIndex: 80 }}
      onDragStart={() => {
        draggedRef.current = true;
        onBringToFront(photo.id);
      }}
      onDragEnd={() => {
        window.setTimeout(() => {
          draggedRef.current = false;
        }, 120);
      }}
      style={{ zIndex, perspective: 1000 }}
      className="relative mx-auto w-full max-w-[260px] touch-pan-y select-none"
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: reducedMotion ? 0.01 : 0.55, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
        onClick={handleCardTap}
        className="relative cursor-grab rounded-xl bg-[#FAF4EA] p-3 pb-10 text-midnight shadow-[0_18px_42px_-12px_rgba(5,2,14,0.88)] active:cursor-grabbing"
      >
        {/* Front Face */}
        <div style={{ backfaceVisibility: 'hidden' }} className="relative">
          <div className="overflow-hidden rounded-sm bg-midnight/15">
            <SmartImage
              photo={photo}
              aspectRatio={1}
              sizes="(max-width: 640px) 75vw, 240px"
              className="pointer-events-none w-full"
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
            <p className="font-hand truncate text-lg text-[#2A1B5C]">
              {photo.dateTaken.slice(0, 10)}
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label={GALLERY_COPY.polaroid.openLightboxLabel}
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenLightbox(photo);
                }}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#2A1B5C]/70 transition-colors hover:bg-[#2A1B5C]/10 hover:text-[#2A1B5C]"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label={
                  isFavorite
                    ? GALLERY_COPY.polaroid.unfavoriteAriaLabel
                    : GALLERY_COPY.polaroid.favoriteAriaLabel
                }
                onClick={(e) => {
                  e.stopPropagation();
                  triggerFavoriteBurst();
                }}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-transform active:scale-90"
              >
                <Heart
                  className={cn(
                    'h-4 w-4 transition-colors',
                    isFavorite
                      ? 'fill-aurora-magenta text-aurora-magenta'
                      : 'text-[#2A1B5C]/55 hover:text-aurora-magenta',
                  )}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Back Face: Handwritten Note */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
          className="absolute inset-0 flex flex-col justify-between rounded-xl bg-[#F6EFE2] p-5 text-center"
        >
          <span className="text-[10px] tracking-[0.2em] text-[#2A1B5C]/55 uppercase">
            {photo.dateTaken.slice(0, 10)}
          </span>
          <p className="font-hand text-2xl leading-snug text-[#1B1030]">
            “{photo.caption}”
          </p>
          <div className="flex justify-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              className="text-xs text-[#2A1B5C] hover:bg-[#2A1B5C]/10 hover:text-[#1B1030]"
              onClick={(e) => {
                e.stopPropagation();
                onOpenLightbox(photo);
              }}
            >
              {GALLERY_COPY.polaroid.openLightboxLabel}
            </Button>
          </div>
        </div>

        {/* Double-Tap Heart Burst */}
        <AnimatePresence>
          {bursting && !reducedMotion ? (
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.4, opacity: 1 }}
              animate={{ scale: 1.85, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
            >
              <Heart className="h-14 w-14 fill-aurora-magenta text-aurora-magenta drop-shadow-[0_0_16px_rgba(255,95,162,0.85)]" />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

/**
 * Scattered polaroid pile with inertia drag-toss, tap-to-flip handwritten notes, and double-tap favorite bursts.
 */
export function PolaroidPileView({
  photos,
  favoriteIds,
  onOpenLightbox,
  onToggleFavorite,
}: PolaroidPileViewProps) {
  const pileRef = useRef<HTMLDivElement | null>(null);
  const [zMap, setZMap] = useState<Record<string, number>>({});
  const topZRef = useRef(10);
  const [resetEpoch, setResetEpoch] = useState(0);

  const bringToFront = useCallback((id: string) => {
    topZRef.current += 1;
    const next = topZRef.current;
    setZMap((map) => ({ ...map, [id]: next }));
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-ink-secondary sm:text-sm">
          {GALLERY_COPY.polaroid.hint}
        </p>
        <Button
          size="sm"
          variant="glass"
          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          onClick={() => {
            audioEngine.playSfx('paper');
            setResetEpoch((prev) => prev + 1);
            setZMap({});
            topZRef.current = 10;
          }}
        >
          {GALLERY_COPY.polaroid.resetPileLabel}
        </Button>
      </div>

      <div
        key={resetEpoch}
        ref={pileRef}
        className="relative grid grid-cols-1 gap-7 rounded-panel border border-champagne/15 bg-midnight/35 p-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
      >
        {photos.map((photo, idx) => (
          <PolaroidCard
            key={photo.id}
            photo={photo}
            zIndex={zMap[photo.id] ?? idx + 1}
            isFavorite={favoriteIds.includes(photo.id)}
            pileRef={pileRef}
            onBringToFront={bringToFront}
            onToggleFavorite={onToggleFavorite}
            onOpenLightbox={onOpenLightbox}
          />
        ))}
      </div>
    </div>
  );
}
