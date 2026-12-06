import { Heart, Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import {
  lazy,
  type PointerEvent,
  Suspense,
  useCallback,
  useRef,
  useState,
  type WheelEvent,
} from 'react';
import { GlassCard, IconButton, SmartImage, Sparkle } from '@/components/ui';
import { GALLERY_COPY } from '@/content/gallery';
import type { CuratedPhoto } from '@/content/photos.types';
import { useMediaQuery, useReducedMotion } from '@/hooks';
import { useQuality } from '@/hooks/useQuality';
import { audioEngine } from '@/lib/audio';
import { cn } from '@/lib/cn';

const ConstellationScene3D = lazy(() => import('./ConstellationScene3D'));

export interface ConstellationViewProps {
  photos: readonly CuratedPhoto[];
  favoriteIds: readonly string[];
  onOpenLightbox: (photo: CuratedPhoto) => void;
  onToggleFavorite: (photoId: string) => void;
}

function ConstellationFallbackDrift({
  photos,
  favoriteIds,
  onOpenLightbox,
  onToggleFavorite,
}: ConstellationViewProps) {
  const reducedMotion = useReducedMotion();
  const [pointerShift, setPointerShift] = useState({ x: 0, y: 0 });

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 18;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 14;
    setPointerShift({ x: nx, y: ny });
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setPointerShift({ x: 0, y: 0 })}
      className="relative space-y-4"
    >
      <p className="text-center text-xs text-ink-muted">
        {GALLERY_COPY.constellation.dragHintFallback}
      </p>
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((photo, idx) => {
          const depth = (idx % 3) + 1;
          const isFav = favoriteIds.includes(photo.id);
          const offsetX = reducedMotion ? 0 : pointerShift.x * (depth * 0.25);
          const offsetY =
            (idx % 2 === 1 ? 14 : 0) +
            (reducedMotion ? 0 : pointerShift.y * (depth * 0.25));

          return (
            <div
              key={photo.id}
              style={{
                transform: `translate3d(${offsetX}px, ${offsetY}px, 0)`,
                transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="group relative"
            >
              <GlassCard
                padding="none"
                glow={isFav ? 'rose' : 'none'}
                className="overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => onOpenLightbox(photo)}
                  className="block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-warm-gold"
                >
                  <SmartImage
                    photo={photo}
                    aspectRatio={0.85}
                    sizes="(max-width: 640px) 46vw, 24vw"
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
                  className="absolute top-2.5 right-2.5 z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-champagne/25 bg-midnight/75 backdrop-blur-md transition-transform active:scale-90"
                >
                  <Heart
                    className={cn(
                      'h-4 w-4 transition-colors',
                      isFav ? 'fill-aurora-magenta text-aurora-magenta' : 'text-champagne',
                    )}
                  />
                </button>
              </GlassCard>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Constellation mode: interactive 3D R3F spiral gallery on capable desktops, 2D parallax drift elsewhere.
 */
export function ConstellationView({
  photos,
  favoriteIds,
  onOpenLightbox,
  onToggleFavorite,
}: ConstellationViewProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)', false);
  const reducedMotion = useReducedMotion();
  const { webglSupported, tier } = useQuality();

  const use3D = isDesktop && webglSupported && tier !== 'low' && !reducedMotion;

  const targetZRef = useRef(10);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const draggingRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });
  const [hoveredPhoto, setHoveredPhoto] = useState<CuratedPhoto | null>(null);

  const minZ = Math.min(2, -(photos.length * 1.45) + 8);
  const maxZ = 10;

  const clampTargetZ = useCallback(
    (next: number) => Math.max(minZ, Math.min(maxZ, next)),
    [maxZ, minZ],
  );

  const handleWheel = useCallback(
    (e: WheelEvent<HTMLDivElement>) => {
      targetZRef.current = clampTargetZ(targetZRef.current - e.deltaY * 0.015);
    },
    [clampTargetZ],
  );

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.lastX;
    const dy = e.clientY - draggingRef.current.lastY;
    draggingRef.current.lastX = e.clientX;
    draggingRef.current.lastY = e.clientY;
    dragOffsetRef.current.x = Math.max(-4.5, Math.min(4.5, dragOffsetRef.current.x - dx * 0.012));
    dragOffsetRef.current.y = Math.max(-3.5, Math.min(3.5, dragOffsetRef.current.y + dy * 0.012));
  };

  const handlePointerUp = () => {
    draggingRef.current.active = false;
  };

  if (!use3D) {
    return (
      <ConstellationFallbackDrift
        photos={photos}
        favoriteIds={favoriteIds}
        onOpenLightbox={onOpenLightbox}
        onToggleFavorite={onToggleFavorite}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div
        data-cursor="drag"
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="relative h-[68dvh] min-h-[460px] w-full overflow-hidden rounded-panel border border-champagne/20 bg-midnight/45 shadow-glass backdrop-blur-sm"
      >
        <Suspense
          fallback={
            <div className="flex h-full items-center justify-center">
              <Sparkle size="lg" tone="gold" />
            </div>
          }
        >
          <ConstellationScene3D
            photos={photos}
            favoriteIds={favoriteIds}
            targetZRef={targetZRef}
            dragOffsetRef={dragOffsetRef}
            onHoverPhoto={setHoveredPhoto}
            onSelectPhoto={onOpenLightbox}
          />
        </Suspense>

        {/* Bottom Caption & Controls */}
        <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-end justify-between gap-4">
          <div className="max-w-md rounded-2xl border border-champagne/20 bg-midnight/75 px-4 py-2.5 backdrop-blur-xl">
            <p className="font-display text-lg text-champagne italic">
              {hoveredPhoto ? hoveredPhoto.caption : GALLERY_COPY.constellation.dragHintDesktop}
            </p>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <IconButton
              icon={<ZoomIn className="h-4 w-4" />}
              label={GALLERY_COPY.constellation.zoomInLabel}
              size="sm"
              onClick={() => {
                audioEngine.playSfx('pop');
                targetZRef.current = clampTargetZ(targetZRef.current - 4);
              }}
            />
            <IconButton
              icon={<ZoomOut className="h-4 w-4" />}
              label={GALLERY_COPY.constellation.zoomOutLabel}
              size="sm"
              onClick={() => {
                audioEngine.playSfx('pop');
                targetZRef.current = clampTargetZ(targetZRef.current + 4);
              }}
            />
          </div>
        </div>
      </div>

      {/* Accessible thumbnail strip for keyboard navigation inside 3D Constellation View */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {photos.map((photo) => (
          <button
            key={photo.id}
            type="button"
            aria-label={`${GALLERY_COPY.constellation.openPhotoLabel}: ${photo.caption}`}
            onClick={() => onOpenLightbox(photo)}
            className="group relative h-12 w-12 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-champagne/20 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-warm-gold"
          >
            <SmartImage photo={photo} aspectRatio={1} sizes="48px" className="h-full w-full" />
            <span className="absolute inset-0 flex items-center justify-center bg-midnight/40 opacity-0 transition-opacity group-hover:opacity-100">
              <Maximize2 className="h-3.5 w-3.5 text-champagne" />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
