import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Button, Divider, IconButton, Sparkle, SplitText } from '@/components/ui';
import { useDialogAccessibility } from '@/components/ui/dialogUtils';
import { REASONS_COPY } from '@/content/reasons';
import { useReducedMotion } from '@/hooks';

export interface FinalReasonOverlayProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Fullscreen emotional moment unlocked once all 30 reasons in the jar are found.
 */
export function FinalReasonOverlay({ open, onClose }: FinalReasonOverlayProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const reducedMotion = useReducedMotion();

  useDialogAccessibility(open, containerRef, onClose);

  if (typeof document === 'undefined') return null;

  const { finalMoment } = REASONS_COPY;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          ref={containerRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.45 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-midnight/94 px-5 py-10 backdrop-blur-2xl"
        >
          <div className="relative w-full max-w-2xl rounded-panel border border-warm-gold/35 bg-gradient-to-b from-deep-plum/90 to-midnight/95 p-7 text-center shadow-glow-gold sm:p-12">
            <div className="absolute top-4 right-4">
              <IconButton
                icon={<X className="h-4 w-4" />}
                label={finalMoment.closeLabel}
                variant="ghost"
                onClick={onClose}
              />
            </div>

            <div className="mb-3 flex items-center justify-center gap-2 text-xs tracking-[0.22em] text-warm-gold uppercase">
              <Sparkle size="xs" tone="gold" />
              <span>{finalMoment.eyebrow}</span>
              <Sparkle size="xs" tone="blush" delaySeconds={0.7} />
            </div>

            <h2 id={titleId} className="sr-only">
              {finalMoment.dialogTitle}
            </h2>

            <SplitText
              as="p"
              text={finalMoment.heading}
              shimmer
              trigger="mount"
              className="font-display text-3xl font-semibold sm:text-5xl"
            />

            <Divider />

            <div className="space-y-4 text-sm leading-relaxed text-ink-secondary sm:text-base">
              {finalMoment.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <p className="font-display mt-7 text-2xl font-medium text-champagne italic sm:text-3xl">
              {finalMoment.vowLine}
            </p>

            <p className="font-hand mt-4 text-3xl text-rose-gold">
              {finalMoment.signature}
            </p>

            <div className="mt-8 flex justify-center">
              <Button variant="glow" onClick={onClose}>
                {finalMoment.closeLabel}
              </Button>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
