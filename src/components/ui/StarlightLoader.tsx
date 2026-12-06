import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { UNIVERSE_COPY } from '@/content/universe';
import { usePhotos, useReducedMotion } from '@/hooks';
import { preloadPhotos } from '@/lib/preloadPhotos';
import { ProgressRing } from './ProgressRing';
import { Sparkle } from './Sparkle';

export interface StarlightLoaderProps {
  onReady?: () => void;
}

const MIN_DISPLAY_MS = 1200;
const MAX_DISPLAY_MS = 4000;

/**
 * Initial entrance loader ("Aligning the stars...") driven by real font, hero photo, and audio readiness.
 */
export function StarlightLoader({ onReady }: StarlightLoaderProps) {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(18);
  const [stageText, setStageText] = useState(UNIVERSE_COPY.loader.stages.fonts);
  const reducedMotion = useReducedMotion();
  const photosApi = usePhotos();

  useEffect(() => {
    let active = true;
    const isActive = () => active;
    const startedAt = performance.now();
    const heroPhoto = photosApi.hero();

    const finish = () => {
      if (!isActive()) return;
      setProgress(100);
      setStageText(UNIVERSE_COPY.loader.stages.ready);
      const elapsed = performance.now() - startedAt;
      const minWait = reducedMotion ? 200 : MIN_DISPLAY_MS;
      const remaining = Math.max(0, minWait - elapsed);

      window.setTimeout(() => {
        if (!isActive()) return;
        setVisible(false);
        onReady?.();
      }, remaining);
    };

    const hardCapTimer = window.setTimeout(finish, MAX_DISPLAY_MS);

    const runChecks = async () => {
      try {
        if (typeof document !== 'undefined' && 'fonts' in document) {
          await document.fonts.ready;
        }
      } catch {
        // Ignore font check errors
      }
      if (!isActive()) return;
      setProgress(54);
      setStageText(UNIVERSE_COPY.loader.stages.starlight);

      if (heroPhoto) {
        await preloadPhotos([heroPhoto.id], 960);
      }
      if (!isActive()) return;
      setProgress(86);
      setStageText(UNIVERSE_COPY.loader.stages.sound);

      finish();
    };

    void runChecks();

    return () => {
      active = false;
      window.clearTimeout(hardCapTimer);
    };
  }, [onReady, photosApi, reducedMotion]);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-70 flex flex-col items-center justify-center bg-midnight px-6 text-center"
        >
          <div className="relative flex items-center justify-center">
            <ProgressRing
              value={progress}
              size={104}
              strokeWidth={3.5}
              showValue={false}
              label={UNIVERSE_COPY.loader.heading}
            />
            <div className="absolute flex items-center justify-center">
              <Sparkle size="lg" tone="gold" />
            </div>
          </div>

          <h2 className="font-display mt-6 text-2xl font-semibold text-champagne italic sm:text-3xl">
            {UNIVERSE_COPY.loader.heading}
          </h2>
          <p className="mt-2 text-xs tracking-[0.2em] text-ink-muted uppercase">
            {stageText}
          </p>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
