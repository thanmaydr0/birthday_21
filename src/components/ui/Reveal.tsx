import { motion } from 'framer-motion';
import { type ReactNode } from 'react';
import { useInView, useReducedMotion } from '@/hooks';
import { cn } from '@/lib/cn';

export type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'none';

export interface RevealProps {
  children: ReactNode;
  direction?: RevealDirection;
  delay?: number;
  staggerIndex?: number;
  staggerStep?: number;
  duration?: number;
  distance?: number;
  once?: boolean;
  className?: string;
}

const LUXE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function getInitialOffset(direction: RevealDirection, distance: number) {
  switch (direction) {
    case 'up':
      return { x: 0, y: distance };
    case 'down':
      return { x: 0, y: -distance };
    case 'left':
      return { x: distance, y: 0 };
    case 'right':
      return { x: -distance, y: 0 };
    case 'none':
      return { x: 0, y: 0 };
  }
}

/**
 * Scroll-triggered entrance wrapper supporting directional glides and stagger indices.
 */
export function Reveal({
  children,
  direction = 'up',
  delay = 0,
  staggerIndex = 0,
  staggerStep = 0.08,
  duration = 0.72,
  distance = 22,
  once = true,
  className,
}: RevealProps) {
  const [ref, isInView] = useInView({ once });
  const reducedMotion = useReducedMotion();

  const offset = reducedMotion ? { x: 0, y: 0 } : getInitialOffset(direction, distance);
  const totalDelay = delay + staggerIndex * staggerStep;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: offset.x, y: offset.y }}
      animate={
        isInView
          ? { opacity: 1, x: 0, y: 0 }
          : { opacity: 0, x: offset.x, y: offset.y }
      }
      transition={{
        duration: reducedMotion ? 0.01 : duration,
        delay: reducedMotion ? 0 : totalDelay,
        ease: LUXE_EASE,
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
