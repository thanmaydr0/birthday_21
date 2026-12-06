import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { type ReactNode, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { APP_SHELL_COPY } from '@/content/config';
import { useReducedMotion } from '@/hooks';
import { cn } from '@/lib/cn';
import { useDialogAccessibility } from './dialogUtils';
import { IconButton } from './IconButton';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  closeLabel?: string;
  className?: string;
}

/**
 * Centered accessible modal dialog with focus trap, backdrop blur, and Escape handling.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  closeLabel = APP_SHELL_COPY.aria.closeDialog,
  className,
}: ModalProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();
  const reducedMotion = useReducedMotion();

  useDialogAccessibility(open, containerRef, onClose);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.28 }}
            className="fixed inset-0 bg-midnight/75 backdrop-blur-md"
          />

          <motion.div
            ref={containerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descriptionId : undefined}
            tabIndex={-1}
            initial={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.94, y: 18 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 12 }
            }
            transition={{
              duration: reducedMotion ? 0.01 : 0.38,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={cn(
              'relative z-10 w-full max-w-lg overflow-hidden rounded-panel border border-champagne/20',
              'bg-deep-plum/90 p-6 shadow-glass backdrop-blur-2xl sm:p-8',
              className,
            )}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2
                  id={titleId}
                  className="font-display text-2xl font-semibold text-champagne sm:text-3xl"
                >
                  {title}
                </h2>
                {description ? (
                  <p id={descriptionId} className="mt-1 text-sm text-ink-muted">
                    {description}
                  </p>
                ) : null}
              </div>
              <IconButton
                icon={<X className="h-4 w-4" />}
                label={closeLabel}
                variant="ghost"
                size="sm"
                onClick={onClose}
              />
            </div>

            <div className="text-ink-secondary">{children}</div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
