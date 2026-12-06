import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { GlassCard, Sparkle } from '@/components/ui';
import { REASONS_COPY, type ReasonEntry } from '@/content/reasons';
import { useReducedMotion } from '@/hooks';
import { cn } from '@/lib/cn';

export interface ReasonNoteCardProps {
  reason: ReasonEntry | null;
  reasonIndex: number;
  totalCount: number;
}

const CATEGORY_TONE_CLASSES = {
  tiny: 'border-sky-300/35 bg-sky-300/12 text-sky-200',
  big: 'border-warm-gold/40 bg-warm-gold/15 text-warm-gold',
  funny: 'border-aurora-magenta/40 bg-aurora-magenta/15 text-blush',
} as const;

/**
 * Unfolding note card that types out the selected reason character-by-character in handwriting.
 */
export function ReasonNoteCard({
  reason,
  reasonIndex,
  totalCount,
}: ReasonNoteCardProps) {
  const reducedMotion = useReducedMotion();
  const [typingState, setTypingState] = useState<{ id: string; count: number }>({
    id: '',
    count: 0,
  });

  useEffect(() => {
    if (!reason || reducedMotion) return;
    let current = 0;
    const timer = window.setInterval(() => {
      current += 2;
      if (current >= reason.text.length) {
        setTypingState({ id: reason.id, count: reason.text.length });
        window.clearInterval(timer);
      } else {
        setTypingState({ id: reason.id, count: current });
      }
    }, 24);

    return () => {
      window.clearInterval(timer);
    };
  }, [reason, reducedMotion]);

  const typedCount = !reason
    ? 0
    : reducedMotion
      ? reason.text.length
      : typingState.id === reason.id
        ? typingState.count
        : 0;
  const visibleText = reason ? reason.text.slice(0, typedCount) : '';

  return (
    <div style={{ perspective: 1000 }} className="w-full">
      <AnimatePresence mode="wait">
        {reason ? (
          <motion.div
            key={reason.id}
            initial={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 0, rotateX: -22, scale: 0.94, y: 14 }
            }
            animate={{ opacity: 1, rotateX: 0, scale: 1, y: 0 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: -10 }
            }
            transition={{ duration: reducedMotion ? 0.01 : 0.48, ease: [0.22, 1, 0.36, 1] }}
          >
            <GlassCard tilt glow="rose" padding="lg" className="min-h-60">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium tracking-wider uppercase',
                    CATEGORY_TONE_CLASSES[reason.category],
                  )}
                >
                  <Sparkle
                    size="xs"
                    tone={
                      reason.category === 'tiny'
                        ? 'blue'
                        : reason.category === 'funny'
                          ? 'blush'
                          : 'gold'
                    }
                  />
                  <span>{REASONS_COPY.categories[reason.category]}</span>
                </span>

                <span className="font-mono text-xs text-ink-muted">
                  {REASONS_COPY.noteCard.reasonPrefix} #{String(reasonIndex + 1).padStart(2, '0')} /{' '}
                  {totalCount}
                </span>
              </div>

              <p
                aria-label={reason.text}
                className="font-hand min-h-28 text-2xl leading-snug text-champagne sm:text-3xl"
              >
                {visibleText}
                {!reducedMotion && typedCount < reason.text.length ? (
                  <span
                    aria-hidden="true"
                    className="ml-0.5 inline-block h-6 w-0.5 animate-pulse bg-warm-gold align-middle"
                  />
                ) : null}
              </p>

              <p className="font-hand mt-5 text-right text-xl text-rose-gold">
                {REASONS_COPY.noteCard.signature}
              </p>
            </GlassCard>
          </motion.div>
        ) : (
          <motion.div
            key="empty-note"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <GlassCard padding="lg" className="flex min-h-60 flex-col items-center justify-center text-center">
              <Sparkle size="md" tone="gold" className="mb-3" />
              <h2 className="font-display text-2xl font-semibold text-champagne">
                {REASONS_COPY.noteCard.emptyTitle}
              </h2>
              <p className="mt-2 max-w-xs text-sm text-ink-secondary">
                {REASONS_COPY.noteCard.emptyPrompt}
              </p>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
