import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { GlassCard, IconButton, Sparkle } from '@/components/ui';
import { CAKE_COPY } from '@/content/cake';
import { useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';
import { cn } from '@/lib/cn';

/**
 * Swipeable and clickable stack of 21 personalized birthday wishes unlocked after candles go out.
 */
export function TwentyOneWishesDeck() {
  const reducedMotion = useReducedMotion();
  const wishes = CAKE_COPY.wishesDeck.wishes;
  const [index, setIndex] = useState(0);

  const current = wishes[index] ?? wishes[0];
  if (!current) return null;

  const goNext = () => {
    audioEngine.playSfx('paper');
    setIndex((prev) => (prev + 1) % wishes.length);
  };

  const goPrev = () => {
    audioEngine.playSfx('paper');
    setIndex((prev) => (prev - 1 + wishes.length) % wishes.length);
  };

  const handleDragEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -55 || info.velocity.x < -360) {
      goNext();
    } else if (info.offset.x > 55 || info.velocity.x > 360) {
      goPrev();
    }
  };

  return (
    <section aria-labelledby="wishes-deck-heading" className="mx-auto w-full max-w-xl text-center">
      <h2
        id="wishes-deck-heading"
        className="font-display text-3xl font-semibold text-champagne sm:text-4xl"
      >
        {CAKE_COPY.wishesDeck.heading}
      </h2>
      <p className="mt-1.5 text-xs text-ink-secondary sm:text-sm">
        {CAKE_COPY.wishesDeck.subheading}
      </p>

      <div className="mt-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            data-cursor="drag"
            drag={reducedMotion ? false : 'x'}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.4}
            onDragEnd={handleDragEnd}
            onClick={goNext}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, x: 24, rotate: 2 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -24, rotate: -2 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="cursor-grab active:cursor-grabbing"
          >
            <GlassCard
              glow={current.tone === 'tender' ? 'gold' : 'rose'}
              padding="lg"
              className="min-h-48 flex flex-col items-center justify-center"
            >
              <Sparkle
                size="sm"
                tone={current.tone === 'tender' ? 'gold' : 'blush'}
                className="mb-3"
              />
              <p
                className={cn(
                  'font-display text-xl leading-relaxed sm:text-2xl',
                  current.tone === 'tender' ? 'text-champagne italic' : 'text-blush',
                )}
              >
                {current.text}
              </p>
            </GlassCard>
          </motion.div>
        </AnimatePresence>

        <div className="mt-4 flex items-center justify-center gap-4">
          <IconButton
            icon={<ChevronLeft className="h-4 w-4" />}
            label={CAKE_COPY.wishesDeck.prevLabel}
            size="sm"
            onClick={goPrev}
          />
          <span className="font-mono text-xs text-warm-gold">
            {index + 1} {CAKE_COPY.wishesDeck.counterSuffix}
          </span>
          <IconButton
            icon={<ChevronRight className="h-4 w-4" />}
            label={CAKE_COPY.wishesDeck.nextLabel}
            size="sm"
            onClick={goNext}
          />
        </div>
      </div>
    </section>
  );
}
