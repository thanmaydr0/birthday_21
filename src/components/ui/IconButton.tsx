import { motion, type HTMLMotionProps } from 'framer-motion';
import { type ReactNode } from 'react';
import { useReducedMotion } from '@/hooks';
import { cn } from '@/lib/cn';

export type IconButtonVariant = 'glass' | 'ghost' | 'glow';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'children' | 'aria-label'> {
  icon: ReactNode;
  label: string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
}

const VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  glass:
    'bg-deep-plum/65 text-champagne border border-champagne/20 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(246,227,197,0.2)] hover:border-warm-gold/50 hover:text-warm-gold',
  ghost:
    'bg-transparent text-ink-secondary border border-transparent hover:bg-champagne/10 hover:text-champagne',
  glow: 'bg-gradient-to-br from-warm-gold to-rose-gold text-midnight border border-champagne/45 shadow-glow-gold hover:brightness-105',
};

const SIZE_CLASSES: Record<IconButtonSize, string> = {
  sm: 'h-9 w-9',
  md: 'h-11 w-11',
  lg: 'h-13 w-13',
};

/**
 * Tactile circular icon control with required accessible label and celestial hover state.
 */
export function IconButton({
  icon,
  label,
  variant = 'glass',
  size = 'md',
  type = 'button',
  className,
  disabled,
  ...rest
}: IconButtonProps) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.button
      type={type}
      aria-label={label}
      disabled={disabled}
      whileHover={reducedMotion || disabled ? undefined : { scale: 1.06 }}
      whileTap={reducedMotion || disabled ? undefined : { scale: 0.94 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full',
        'transition-colors duration-fast ease-luxe disabled:cursor-not-allowed disabled:opacity-45',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...rest}
    >
      {icon}
    </motion.button>
  );
}
