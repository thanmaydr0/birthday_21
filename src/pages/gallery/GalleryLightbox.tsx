import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart, Play, X, ZoomIn, ZoomOut } from 'lucide-react';
import {
  type TouchEvent as ReactTouchEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { Button, IconButton, SmartImage } from '@/components/ui';
import { useDialogAccessibility } from '@/components/ui/dialogUtils';
import { GALLERY_COPY } from '@/content/gallery';
import type { CuratedPhoto } from '@/content/photos.types';
import { useKeyboard, useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';
import { cn } from '@/lib/cn';
import { preloadPhotos } from '@/lib/preloadPhotos';

export interface GalleryLightboxProps {
  photos: readonly CuratedPhoto[];
  activeIndex: number | null;
  favoriteIds: readonly string[];
  onChangeIndex: (index: number | null) => void;
  onToggleFavorite: (photoId: string) => void;
  onStartSlideshow: () => void;
}

/**
 * Accessible fullscreen lightbox with neighbor preloading, pinch-to-zoom, swipe gestures, and keyboard nav.
 */
export function GalleryLightbox({
  photos,
  activeIndex,
  favoriteIds,
  onChangeIndex,
  onToggleFavorite,
  onStartSlideshow,
}: GalleryLightboxProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const reducedMotion = useReducedMotion();
  const [zoom, setZoom] = useState(1);
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);

  const isOpen = activeIndex !== null && photos.length > 0;
  const safeIndex =
    activeIndex !== null && photos.length > 0
      ? ((activeIndex % photos.length) + photos.length) % photos.length
      : 0;
  const activePhoto = isOpen ? photos[safeIndex] : undefined;

  const handleClose = useCallback(() => {
    setZoom(1);
    onChangeIndex(null);
  }, [onChangeIndex]);

  const goNext = useCallback(() => {
    if (!isOpen || photos.length <= 1) return;
    setZoom(1);
    audioEngine.playSfx('pop');
    onChangeIndex((safeIndex + 1) % photos.length);
  }, [isOpen, onChangeIndex, photos.length, safeIndex]);

  const goPrev = useCallback(() => {
    if (!isOpen || photos.length <= 1) return;
    setZoom(1);
    audioEngine.playSfx('pop');
    onChangeIndex((safeIndex - 1 + photos.length) % photos.length);
  }, [isOpen, onChangeIndex, photos.length, safeIndex]);

  useDialogAccessibility(isOpen, containerRef, handleClose);
  useKeyboard('ArrowRight', goNext, { enabled: isOpen, preventDefault: true });
  useKeyboard('ArrowLeft', goPrev, { enabled: isOpen, preventDefault: true });

  // Preload adjacent high-res WebP variants
  useEffect(() => {
    if (!isOpen || photos.length <= 1) return;
    const prev = photos[(safeIndex - 1 + photos.length) % photos.length];
    const next = photos[(safeIndex + 1) % photos.length];
    const ids = [prev?.id, next?.id].filter((id): id is string => Boolean(id));
    if (ids.length > 0) {
      void preloadPhotos(ids, 1600);
    }
  }, [isOpen, photos, safeIndex]);

  const handleDragEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (zoom > 1.08) return;
    if (info.offset.y > 90 || info.velocity.y > 480) {
      handleClose();
      return;
    }
    if (info.offset.x < -65 || info.velocity.x < -420) {
      goNext();
    } else if (info.offset.x > 65 || info.velocity.x > 420) {
      goPrev();
    }
  };

  const handleTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      if (!t1 || !t2) return;
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      pinchStartRef.current = { dist, zoom };
    }
  };

  const handleTouchMove = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchStartRef.current) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      if (!t1 || !t2) return;
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      const scale = dist / Math.max(1, pinchStartRef.current.dist);
      setZoom(Math.max(1, Math.min(3, pinchStartRef.current.zoom * scale)));
    }
  };

  const handleTouchEnd = () => {
    pinchStartRef.current = null;
  };

  if (typeof document === 'undefined') return null;

  const isFav = activePhoto ? favoriteIds.includes(activePhoto.id) : false;

  return createPortal(
    <AnimatePresence>
      {isOpen && activePhoto ? (
        <motion.div
          ref={containerRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.28 }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-midnight/95 px-3 pt-[calc(0.85rem+var(--safe-top))] pb-[calc(1rem+var(--safe-bottom))] backdrop-blur-2xl sm:px-6"
        >
          <h2 id={titleId} className="sr-only">
            {GALLERY_COPY.lightbox.dialogTitle}
          </h2>

          {/* Top Bar */}
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2">
            <span className="font-mono text-xs text-warm-gold">
              {String(safeIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
            </span>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="glass"
                leftIcon={<Play className="h-3.5 w-3.5" />}
                onClick={() => {
                  handleClose();
                  onStartSlideshow();
                }}
              >
                {GALLERY_COPY.slideshowCta}
              </Button>

              <IconButton
                icon={zoom > 1 ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
                label={
                  zoom > 1
                    ? GALLERY_COPY.lightbox.zoomOutLabel
                    : GALLERY_COPY.lightbox.zoomInLabel
                }
                size="sm"
                onClick={() => setZoom((z) => (z > 1 ? 1 : 2))}
              />

              <IconButton
                icon={
                  <Heart
                    className={cn(
                      'h-4 w-4',
                      isFav ? 'fill-aurora-magenta text-aurora-magenta' : 'text-champagne',
                    )}
                  />
                }
                label={
                  isFav
                    ? GALLERY_COPY.polaroid.unfavoriteAriaLabel
                    : GALLERY_COPY.polaroid.favoriteAriaLabel
                }
                size="sm"
                onClick={() => {
                  audioEngine.playSfx('sparkle');
                  onToggleFavorite(activePhoto.id);
                }}
              />

              <IconButton
                icon={<X className="h-4 w-4" />}
                label={GALLERY_COPY.lightbox.closeLabel}
                size="sm"
                onClick={handleClose}
              />
            </div>
          </div>

          {/* Center Photo Stage */}
          <div className="relative mx-auto my-3 flex w-full max-w-5xl flex-1 items-center justify-center overflow-hidden">
            {photos.length > 1 ? (
              <div className="absolute left-1 z-20 hidden sm:block">
                <IconButton
                  icon={<ChevronLeft className="h-5 w-5" />}
                  label={GALLERY_COPY.lightbox.prevLabel}
                  onClick={goPrev}
                />
              </div>
            ) : null}

            <AnimatePresence mode="wait">
              <motion.div
                key={activePhoto.id}
                drag={reducedMotion || zoom > 1.05 ? false : true}
                dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
                dragElastic={0.45}
                onDragEnd={handleDragEnd}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                onDoubleClick={() => setZoom((z) => (z > 1 ? 1 : 2.1))}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: zoom }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                transition={{ duration: reducedMotion ? 0.01 : 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="flex max-h-[68dvh] w-full max-w-3xl items-center justify-center overflow-hidden rounded-3xl border border-champagne/20 bg-deep-plum/50 shadow-glass"
              >
                <SmartImage
                  photo={activePhoto}
                  priority
                  objectFit="contain"
                  sizes="94vw"
                  className="max-h-[68dvh] w-full"
                />
              </motion.div>
            </AnimatePresence>

            {photos.length > 1 ? (
              <div className="absolute right-1 z-20 hidden sm:block">
                <IconButton
                  icon={<ChevronRight className="h-5 w-5" />}
                  label={GALLERY_COPY.lightbox.nextLabel}
                  onClick={goNext}
                />
              </div>
            ) : null}
          </div>

          {/* Caption & Swipe Hint */}
          <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-1.5 text-center">
            <p className="font-display text-xl text-champagne italic sm:text-2xl">
              {activePhoto.caption}
            </p>
            <p className="text-[11px] text-ink-muted">
              {activePhoto.dateTaken.slice(0, 10)} · {GALLERY_COPY.lightbox.swipeHint}
            </p>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
