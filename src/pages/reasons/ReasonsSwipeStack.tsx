import { motion, type PanInfo } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { GlassCard, Sparkle } from '@/components/ui';
import { REASONS_COPY, type ReasonEntry } from '@/content/reasons';
import { useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';

export interface ReasonsSwipeStackProps {
  currentReason: ReasonEntry | null;
  totalFound: number;
  totalCount: number;
  onPullNext: () => void;
}

/**
 * Lightweight swipeable tilting card stack fallback for low-tier phones or reduced motion.
 */
export function ReasonsSwipeStack({
  currentReason,
  totalFound,
  totalCount,
  onPullNext,
}: ReasonsSwipeStackProps) {
  const reducedMotion = useReducedMotion();

  const handleDragEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 65 || Math.abs(info.velocity.x) > 360) {
      audioEngine.playSfx('paper');
      onPullNext();
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-xs flex-col items-center">
      <div className="relative h-64 w-full" style={{ perspective: 900 }}>
        {/* Background stacked depth cards */}
        <div
          aria-hidden="true"
          className="absolute inset-x-3 top-3 h-56 rotate-3 rounded-3xl border border-champagne/15 bg-deep-plum/50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-2 top-1.5 h-56 -rotate-2 rounded-3xl border border-rose-gold/20 bg-deep-plum/65"
        />

        <motion.div
          key={currentReason?.id ?? 'stack-ready'}
          data-cursor="drag"
          drag={reducedMotion ? false : 'x'}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.45}
          whileDrag={{ scale: 1.03, rotate: 4 }}
          onDragEnd={handleDragEnd}
          onClick={() => {
            audioEngine.playSfx('paper');
            onPullNext();
          }}
          className="relative z-10 h-56 w-full cursor-grab active:cursor-grabbing"
        >
          <GlassCard glow="gold" padding="lg" className="flex h-full flex-col items-center justify-center text-center">
            <Sparkle size="md" tone="gold" className="mb-3" />
            <p className="font-display text-2xl font-semibold text-champagne">
              {currentReason
                ? REASONS_COPY.categories[currentReason.category]
                : REASONS_COPY.noteCard.emptyTitle}
            </p>
            <p className="mt-2 text-xs text-ink-secondary">
              {REASONS_COPY.controls.tapStackHint}
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-champagne/20 bg-midnight/60 px-3 py-1 text-[11px] text-warm-gold">
              <Sparkles className="h-3 w-3" />
              <span>
                {totalFound} {REASONS_COPY.counterTemplate.of} {totalCount}
              </span>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
}
