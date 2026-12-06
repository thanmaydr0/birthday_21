import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Divider, IconButton, Sparkle } from '@/components/ui';
import { useDialogAccessibility } from '@/components/ui/dialogUtils';
import { LETTERS_COPY, type OpenWhenEnvelope } from '@/content/letter';
import { useReducedMotion } from '@/hooks';

export interface OpenWhenModalProps {
  envelope: OpenWhenEnvelope | null;
  onClose: () => void;
}

/**
 * Accessible modal displaying an opened "Open When..." letter note.
 */
export function OpenWhenModal({ envelope, onClose }: OpenWhenModalProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const reducedMotion = useReducedMotion();

  useDialogAccessibility(Boolean(envelope), containerRef, onClose);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {envelope ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.25 }}
            className="fixed inset-0 bg-midnight/80 backdrop-blur-md"
          />

          <motion.div
            ref={containerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 0, rotateX: -12, y: 24, scale: 0.94 }
            }
            animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 18, scale: 0.95 }
            }
            transition={{ duration: reducedMotion ? 0.01 : 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-lg rounded-panel border border-warm-gold/30 bg-gradient-to-b from-deep-plum/95 to-midnight/95 p-6 shadow-glow-gold backdrop-blur-2xl sm:p-9"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] tracking-[0.18em] text-warm-gold uppercase">
                  <Sparkle size="xs" tone="gold" />
                  <span>{envelope.teaser}</span>
                </div>
                <h3
                  id={titleId}
                  className="font-hand text-3xl text-champagne sm:text-4xl"
                >
                  {envelope.title}
                </h3>
              </div>

              <IconButton
                icon={<X className="h-4 w-4" />}
                label={LETTERS_COPY.openWhen.closeModalLabel}
                variant="ghost"
                size="sm"
                onClick={onClose}
              />
            </div>

            <Divider className="my-4" />

            <p className="text-sm leading-[1.8] text-ink-secondary sm:text-base">
              {envelope.body}
            </p>

            <p className="font-hand mt-6 text-right text-2xl text-rose-gold">
              {LETTERS_COPY.openWhen.modalSignature}
            </p>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
