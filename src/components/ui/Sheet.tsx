import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import { X } from 'lucide-react';
import { type ReactNode, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { APP_SHELL_COPY } from '@/content/config';
import { useReducedMotion } from '@/hooks';
import { cn } from '@/lib/cn';
import { useDialogAccessibility } from './dialogUtils';
import { IconButton } from './IconButton';

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  closeLabel?: string;
  className?: string;
}

/**
 * Mobile-first bottom sheet with accessible focus trap and swipe-down-to-close gesture.
 */
export function Sheet({
  open,
  onClose,
  title,
  description,
  children,
  closeLabel = APP_SHELL_COPY.aria.closeDialog,
  className,
}: SheetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();
  const reducedMotion = useReducedMotion();

  useDialogAccessibility(open, containerRef, onClose);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 90 || info.velocity.y > 480) {
      onClose();
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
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
            drag={reducedMotion ? false : 'y'}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.45 }}
            onDragEnd={handleDragEnd}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: '100%' }}
            transition={{
              duration: reducedMotion ? 0.01 : 0.44,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={cn(
              'relative z-10 w-full max-w-lg rounded-t-panel border border-b-0 border-champagne/20 sm:rounded-panel sm:border-b',
              'bg-deep-plum/95 px-5 pt-3 pb-[calc(1.5rem+var(--safe-bottom))] shadow-glass backdrop-blur-2xl sm:p-7',
              className,
            )}
          >
            {/* Swipe grab handle */}
            <div
              aria-label={APP_SHELL_COPY.aria.dragHandle}
              className="mx-auto mb-4 h-1.5 w-12 cursor-grab rounded-full bg-champagne/25 active:cursor-grabbing sm:hidden"
            />

            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2
                  id={titleId}
                  className="font-display text-2xl font-semibold text-champagne"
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
