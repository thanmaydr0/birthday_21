import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, X } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconButton, SmartImage, Sparkle } from '@/components/ui';
import { useDialogAccessibility } from '@/components/ui/dialogUtils';
import { GALLERY_COPY } from '@/content/gallery';
import type { CuratedPhoto } from '@/content/photos.types';
import { useKeyboard, useReducedMotion } from '@/hooks';
import { audioEngine, useAudio } from '@/lib/audio';
import { preloadPhotos } from '@/lib/preloadPhotos';

export interface SlideshowOverlayProps {
  open: boolean;
  photos: readonly CuratedPhoto[];
  onClose: () => void;
}

/**
 * Fullscreen Ken Burns slideshow gently synced to live audio energy when playing.
 */
export function SlideshowOverlay({ open, photos, onClose }: SlideshowOverlayProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const reducedMotion = useReducedMotion();
  const audio = useAudio();

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [beatPulse, setBeatPulse] = useState(0);

  useDialogAccessibility(open, containerRef, onClose);
  useKeyboard(
    ' ',
    () => setPaused((p) => !p),
    { enabled: open, preventDefault: true },
  );

  const safeIndex = photos.length > 0 ? index % photos.length : 0;
  const activePhoto = open ? photos[safeIndex] : undefined;

  const advance = useCallback(() => {
    if (photos.length <= 1) return;
    setIndex((prev) => (prev + 1) % photos.length);
  }, [photos.length]);

  // Preload upcoming slide
  useEffect(() => {
    if (!open || photos.length <= 1) return;
    const next = photos[(safeIndex + 1) % photos.length];
    if (next) void preloadPhotos([next.id], 1600);
  }, [open, photos, safeIndex]);

  // Beat-synced or steady auto-advance
  useEffect(() => {
    if (!open || paused || photos.length <= 1) return;

    const isAudioActive = audio.started && !audio.muted;
    let slideStart = performance.now();
    let rafId = 0;
    let lastPulseCheck = 0;

    if (!isAudioActive) {
      const timer = window.setInterval(advance, 4800);
      return () => {
        window.clearInterval(timer);
      };
    }

    const tick = (now: number) => {
      const elapsed = now - slideStart;
      if (now - lastPulseCheck > 90) {
        lastPulseCheck = now;
        const levels = audioEngine.sampleLevels(4);
        const avg = levels.reduce((acc, v) => acc + v, 0) / Math.max(1, levels.length);
        setBeatPulse(avg);

        if ((elapsed >= 3400 && avg > 0.56) || elapsed >= 5800) {
          slideStart = now;
          advance();
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [advance, audio.muted, audio.started, open, paused, photos.length]);

  if (typeof document === 'undefined') return null;

  const beatSynced = audio.started && !audio.muted;

  return createPortal(
    <AnimatePresence>
      {open && activePhoto ? (
        <motion.div
          ref={containerRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.4 }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-midnight px-4 pt-[calc(1rem+var(--safe-top))] pb-[calc(1.25rem+var(--safe-bottom))]"
        >
          <h2 id={titleId} className="sr-only">
            {GALLERY_COPY.slideshow.dialogTitle}
          </h2>

          {/* Top Overlay Controls */}
          <div className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-3">
            <div className="flex items-center gap-2 rounded-full border border-champagne/20 bg-midnight/65 px-3.5 py-1.5 text-xs text-champagne backdrop-blur-md">
              <Sparkle size="xs" tone={beatSynced ? 'gold' : 'blush'} />
              <span>
                {beatSynced
                  ? GALLERY_COPY.slideshow.beatSyncedLabel
                  : GALLERY_COPY.slideshow.steadyLabel}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <IconButton
                icon={paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                label={paused ? GALLERY_COPY.slideshow.playLabel : GALLERY_COPY.slideshow.pauseLabel}
                onClick={() => setPaused((p) => !p)}
              />
              <IconButton
                icon={<X className="h-4 w-4" />}
                label={GALLERY_COPY.slideshow.exitLabel}
                onClick={onClose}
              />
            </div>
          </div>

          {/* Ken Burns Crossfade Stage */}
          <div className="relative my-4 flex flex-1 items-center justify-center overflow-hidden rounded-panel border border-champagne/15 bg-midnight">
            <div
              aria-hidden="true"
              style={{ opacity: 0.25 + beatPulse * 0.45 }}
              className="pointer-events-none absolute inset-0 z-10 bg-radial from-transparent via-transparent to-midnight/85 transition-opacity duration-150"
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={activePhoto.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reducedMotion ? 0.01 : 1.0, ease: [0.4, 0, 0.2, 1] }}
                className="relative flex h-full w-full items-center justify-center overflow-hidden"
              >
                <motion.div
                  initial={reducedMotion ? { scale: 1 } : { scale: 1.02, x: '0%', y: '0%' }}
                  animate={
                    reducedMotion || paused
                      ? { scale: 1.02 }
                      : {
                          scale: 1.11,
                          x: `${(50 - activePhoto.focalPoint.x) * 0.14}%`,
                          y: `${(50 - activePhoto.focalPoint.y) * 0.14}%`,
                        }
                  }
                  transition={{ duration: 5.2, ease: 'linear' }}
                  className="h-full w-full"
                >
                  <SmartImage
                    photo={activePhoto}
                    priority
                    aspectRatio="auto"
                    sizes="100vw"
                    className="h-full w-full"
                  />
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Caption */}
          <div className="relative z-20 mx-auto max-w-2xl text-center">
            <p className="font-display text-2xl text-champagne italic sm:text-3xl">
              {activePhoto.caption}
            </p>
            <p className="mt-1 font-mono text-xs text-ink-muted">
              {String(safeIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')} ·{' '}
              {activePhoto.dateTaken.slice(0, 10)}
            </p>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
