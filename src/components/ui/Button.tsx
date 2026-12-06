import {
  motion,
  useMotionValue,
  useSpring,
  type HTMLMotionProps,
} from 'framer-motion';
import {
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useCoarsePointer, useReducedMotion } from '@/hooks';
import { cn } from '@/lib/cn';

export type ButtonVariant = 'glow' | 'glass' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'children' | 'onAnimationStart'> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  magnetic?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

interface RippleBurst {
  id: number;
  x: number;
  y: number;
}

const SPARKLE_ANGLES = [0, 60, 120, 180, 240, 300] as const;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  glow: 'bg-gradient-to-r from-warm-gold via-champagne to-rose-gold text-midnight font-semibold shadow-glow-gold border border-champagne/40 hover:brightness-105',
  glass:
    'bg-deep-plum/60 text-champagne backdrop-blur-xl border border-champagne/20 shadow-[inset_0_1px_0_rgba(246,227,197,0.22),0_12px_32px_-12px_rgba(10,6,20,0.85)] hover:border-warm-gold/45 hover:bg-indigo/50',
  ghost:
    'bg-transparent text-ink-secondary border border-transparent hover:text-champagne hover:bg-champagne/8 hover:border-champagne/15',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-4 py-2 text-sm gap-2',
  md: 'min-h-11 px-6 py-2.5 text-sm sm:text-base gap-2.5',
  lg: 'min-h-13 px-8 py-3.5 text-base sm:text-lg gap-3',
};

/**
 * Primary interactive button with desktop magnetic hover and tap sparkle ripples.
 */
export function Button({
  children,
  variant = 'glow',
  size = 'md',
  magnetic = true,
  leftIcon,
  rightIcon,
  type = 'button',
  disabled,
  className,
  onClick,
  onPointerMove,
  onPointerLeave,
  ...rest
}: ButtonProps) {
  const reducedMotion = useReducedMotion();
  const coarsePointer = useCoarsePointer();
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [ripples, setRipples] = useState<RippleBurst[]>([]);
  const timersRef = useRef<number[]>([]);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 260, damping: 20, mass: 0.5 });
  const springY = useSpring(rawY, { stiffness: 260, damping: 20, mass: 0.5 });

  const enableMagnetic = magnetic && !coarsePointer && !reducedMotion && !disabled;

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
    };
  }, []);

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      onPointerMove?.(event);
      if (!enableMagnetic || !buttonRef.current) return;
      const rect = buttonRef.current.getBoundingClientRect();
      const offsetX = event.clientX - (rect.left + rect.width / 2);
      const offsetY = event.clientY - (rect.top + rect.height / 2);
      rawX.set(Math.max(-10, Math.min(10, offsetX * 0.22)));
      rawY.set(Math.max(-8, Math.min(8, offsetY * 0.22)));
    },
    [enableMagnetic, onPointerMove, rawX, rawY],
  );

  const handlePointerLeave = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      onPointerLeave?.(event);
      rawX.set(0);
      rawY.set(0);
    },
    [onPointerLeave, rawX, rawY],
  );

  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      if (!reducedMotion && buttonRef.current) {
        const rect = buttonRef.current.getBoundingClientRect();
        const x = event.clientX ? event.clientX - rect.left : rect.width / 2;
        const y = event.clientY ? event.clientY - rect.top : rect.height / 2;
        const id = Date.now() + Math.random();
        setRipples((prev) => [...prev.slice(-3), { id, x, y }]);
        const timerId = window.setTimeout(() => {
          setRipples((prev) => prev.filter((item) => item.id !== id));
        }, 720);
        timersRef.current.push(timerId);
      }
      onClick?.(event);
    },
    [onClick, reducedMotion],
  );

  return (
    <motion.button
      ref={buttonRef}
      type={type}
      disabled={disabled}
      style={enableMagnetic ? { x: springX, y: springY } : undefined}
      whileTap={reducedMotion || disabled ? undefined : { scale: 0.97 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      className={cn(
        'relative inline-flex cursor-pointer items-center justify-center overflow-hidden rounded-full font-medium tracking-wide select-none',
        'transition-[filter,border-color,background-color,box-shadow,color] duration-base ease-luxe',
        'disabled:cursor-not-allowed disabled:opacity-45',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...rest}
    >
      {/* Tap ripple + sparkle burst */}
      {ripples.map((burst) => (
        <span
          key={burst.id}
          aria-hidden="true"
          style={{ left: burst.x, top: burst.y }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
        >
          <motion.span
            initial={{ scale: 0.15, opacity: 0.6 }}
            animate={{ scale: 3.4, opacity: 0 }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'block h-12 w-12 rounded-full',
              variant === 'glow' ? 'bg-white/45' : 'bg-warm-gold/35',
            )}
          />
          {SPARKLE_ANGLES.map((angle, idx) => {
            const rad = (angle * Math.PI) / 180;
            const dist = 26 + (idx % 2) * 10;
            return (
              <motion.svg
                key={angle}
                viewBox="0 0 16 16"
                fill="currentColor"
                initial={{ x: 0, y: 0, scale: 0.3, opacity: 1 }}
                animate={{
                  x: Math.cos(rad) * dist,
                  y: Math.sin(rad) * dist,
                  scale: [0.4, 1, 0],
                  opacity: [1, 0.9, 0],
                }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className={cn(
                  'absolute top-1/2 left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2',
                  variant === 'glow' ? 'text-midnight' : 'text-warm-gold',
                )}
              >
                <path d="M8 0L9.7 6.3L16 8L9.7 9.7L8 16L6.3 9.7L0 8L6.3 6.3L8 0Z" />
              </motion.svg>
            );
          })}
        </span>
      ))}

      {leftIcon ? <span className="relative z-10 inline-flex shrink-0">{leftIcon}</span> : null}
      <span className="relative z-10">{children}</span>
      {rightIcon ? <span className="relative z-10 inline-flex shrink-0">{rightIcon}</span> : null}
    </motion.button>
  );
}
