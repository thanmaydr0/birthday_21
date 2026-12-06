import { AnimatePresence, motion } from 'framer-motion';
import { type ReactElement, cloneElement, useId, useState } from 'react';
import { useCoarsePointer, useReducedMotion } from '@/hooks';
import { cn } from '@/lib/cn';

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  content: string;
  placement?: TooltipPlacement;
  children: ReactElement<{
    'aria-describedby'?: string;
    onMouseEnter?: () => void;
    onMouseLeave?: () => void;
    onFocus?: () => void;
    onBlur?: () => void;
  }>;
  className?: string;
}

const PLACEMENT_CLASSES: Record<TooltipPlacement, string> = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2.5',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2.5',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2.5',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2.5',
};

/**
 * Accessible hover/focus tooltip that stays clean and non-intrusive on touch screens.
 */
export function Tooltip({
  content,
  placement = 'top',
  children,
  className,
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();
  const coarsePointer = useCoarsePointer();
  const reducedMotion = useReducedMotion();

  const child = cloneElement(children, {
    'aria-describedby': open ? tooltipId : undefined,
    onMouseEnter: () => {
      if (!coarsePointer) setOpen(true);
      children.props.onMouseEnter?.();
    },
    onMouseLeave: () => {
      setOpen(false);
      children.props.onMouseLeave?.();
    },
    onFocus: () => {
      setOpen(true);
      children.props.onFocus?.();
    },
    onBlur: () => {
      setOpen(false);
      children.props.onBlur?.();
    },
  });

  return (
    <span className={cn('relative inline-flex', className)}>
      {child}
      <AnimatePresence>
        {open ? (
          <motion.span
            id={tooltipId}
            role="tooltip"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 4 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'pointer-events-none absolute z-50 w-max max-w-56 rounded-xl border border-champagne/20',
              'bg-midnight/95 px-3 py-1.5 text-center text-xs font-medium text-champagne',
              'shadow-[0_10px_28px_-8px_rgba(0,0,0,0.85)] backdrop-blur-md',
              PLACEMENT_CLASSES[placement],
            )}
          >
            {content}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </span>
  );
}
