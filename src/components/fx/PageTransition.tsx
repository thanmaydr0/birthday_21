import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getChapterByRoute } from '@/app/chapters';
import { Sparkle } from '@/components/ui';
import { UNIVERSE_COPY } from '@/content/universe';
import { useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';

interface CurtainState {
  id: number;
  eyebrow: string;
  title: string;
}

/**
 * Brief aurora-curtain & star-dust wipe overlay (~860ms) between route transitions.
 */
export function PageTransitionOverlay() {
  const location = useLocation();
  const reducedMotion = useReducedMotion();
  const previousPath = useRef<string>(location.pathname);
  const [curtain, setCurtain] = useState<CurtainState | null>(null);

  useEffect(() => {
    const prev = previousPath.current;
    if (prev === location.pathname) return;
    previousPath.current = location.pathname;

    if (reducedMotion || (prev === '/' && location.pathname === '/home')) return;

    const chapter = getChapterByRoute(location.pathname);
    const eyebrow = chapter
      ? `${UNIVERSE_COPY.transition.chapterPrefix} ${String(chapter.order).padStart(2, '0')}`
      : UNIVERSE_COPY.navigation.brandLabel;
    const title = chapter ? chapter.title : '';

    audioEngine.playSfx('whoosh');

    const showTimer = window.setTimeout(() => {
      setCurtain({
        id: Date.now(),
        eyebrow,
        title,
      });
    }, 0);

    const hideTimer = window.setTimeout(() => {
      setCurtain(null);
    }, 640);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [location.pathname, reducedMotion]);

  if (reducedMotion) return null;

  return (
    <AnimatePresence>
      {curtain ? (
        <motion.div
          key={curtain.id}
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
        >
          {/* Sweeping aurora backdrop */}
          <motion.div
            initial={{ clipPath: 'circle(0% at 50% 50%)', opacity: 0.96 }}
            animate={{ clipPath: 'circle(140% at 50% 50%)', opacity: 0.96 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 backdrop-blur-2xl"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(255,95,162,0.22) 0%, rgba(42,27,92,0.88) 42%, rgba(10,6,20,0.96) 100%)',
            }}
          />

          {/* Chapter title whisper */}
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 1.02 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center gap-2 px-6 text-center"
          >
            <div className="flex items-center gap-2 text-xs tracking-[0.26em] text-warm-gold uppercase">
              <Sparkle size="xs" tone="gold" />
              <span>{curtain.eyebrow}</span>
              <Sparkle size="xs" tone="blush" />
            </div>
            {curtain.title ? (
              <p className="font-display text-3xl font-semibold text-champagne italic sm:text-5xl">
                {curtain.title}
              </p>
            ) : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
