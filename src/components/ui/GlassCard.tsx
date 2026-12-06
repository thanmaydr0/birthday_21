import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import { type PointerEvent, type ReactNode, useCallback, useEffect, useRef } from 'react';
import { useCoarsePointer, useReducedMotion } from '@/hooks';
import { cn } from '@/lib/cn';

export type GlassGlow = 'none' | 'gold' | 'rose' | 'aurora';
export type GlassPadding = 'none' | 'sm' | 'md' | 'lg';

export interface GlassCardProps {
  children: ReactNode;
  tilt?: boolean;
  gyroscope?: boolean;
  glow?: GlassGlow;
  padding?: GlassPadding;
  className?: string;
}

const GLOW_CLASSES: Record<GlassGlow, string> = {
  none: '',
  gold: 'shadow-glow-gold',
  rose: 'shadow-glow-rose',
  aurora: 'shadow-glow-aurora',
};

const PADDING_CLASSES: Record<GlassPadding, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

/**
 * Translucent glassmorphic surface with hairline gradient border and optional pointer/gyro 3D tilt.
 */
export function GlassCard({
  children,
  tilt = false,
  gyroscope = true,
  glow = 'none',
  padding = 'md',
  className,
}: GlassCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const coarsePointer = useCoarsePointer();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawSpotX = useMotionValue(50);
  const rawSpotY = useMotionValue(30);

  const rotateX = useSpring(rawRotateX, { stiffness: 180, damping: 22 });
  const rotateY = useSpring(rawRotateY, { stiffness: 180, damping: 22 });
  const spotX = useSpring(rawSpotX, { stiffness: 180, damping: 26 });
  const spotY = useSpring(rawSpotY, { stiffness: 180, damping: 26 });

  const canTilt = tilt && !reducedMotion;
  const spotlightBackground = useMotionTemplate`radial-gradient(280px circle at ${spotX}% ${spotY}%, rgba(246, 227, 197, 0.14), transparent 72%)`;

  useEffect(() => {
    if (!canTilt || !gyroscope || !coarsePointer || typeof window === 'undefined') return;

    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (event.gamma === null || event.beta === null) return;
      const clampedGamma = Math.max(-25, Math.min(25, event.gamma));
      const clampedBeta = Math.max(-25, Math.min(25, event.beta - 35));
      rawRotateY.set((clampedGamma / 25) * 6);
      rawRotateX.set((-clampedBeta / 25) * 6);
      rawSpotX.set(50 + (clampedGamma / 25) * 32);
      rawSpotY.set(50 + (clampedBeta / 25) * 32);
    };

    window.addEventListener('deviceorientation', handleOrientation, { passive: true });
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, [canTilt, coarsePointer, gyroscope, rawRotateX, rawRotateY, rawSpotX, rawSpotY]);

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (!canTilt || coarsePointer || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      rawRotateY.set((px - 0.5) * 10);
      rawRotateX.set((0.5 - py) * 10);
      rawSpotX.set(px * 100);
      rawSpotY.set(py * 100);
    },
    [canTilt, coarsePointer, rawRotateX, rawRotateY, rawSpotX, rawSpotY],
  );

  const handlePointerLeave = useCallback(() => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawSpotX.set(50);
    rawSpotY.set(30);
  }, [rawRotateX, rawRotateY, rawSpotX, rawSpotY]);

  return (
    <div style={canTilt ? { perspective: 1000 } : undefined} className="w-full">
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          canTilt
            ? {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
            : undefined
        }
        className={cn(
          'relative overflow-hidden rounded-glass bg-deep-plum/55 backdrop-blur-xl',
          'shadow-glass',
          GLOW_CLASSES[glow],
          PADDING_CLASSES[padding],
          className,
        )}
      >
        {/* Hairline border gradient rim */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-glass p-px"
          style={{
            background:
              'linear-gradient(135deg, rgba(242, 200, 121, 0.38), rgba(232, 160, 168, 0.16) 48%, rgba(185, 166, 255, 0.28))',
            WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
          }}
        />

        {/* Interactive lens-bloom spotlight */}
        {canTilt ? (
          <motion.span
            aria-hidden="true"
            style={{ background: spotlightBackground }}
            className="pointer-events-none absolute inset-0 rounded-glass"
          />
        ) : null}

        <div className="relative z-10">{children}</div>
      </motion.div>
    </div>
  );
}
