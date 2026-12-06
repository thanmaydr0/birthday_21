import { cn } from '@/lib/cn';

export type SparkleSize = 'xs' | 'sm' | 'md' | 'lg';
export type SparkleTone = 'gold' | 'champagne' | 'blush' | 'lavender' | 'blue';

export interface SparkleProps {
  size?: SparkleSize;
  tone?: SparkleTone;
  delaySeconds?: number;
  className?: string;
}

const SIZE_CLASSES: Record<SparkleSize, string> = {
  xs: 'h-2.5 w-2.5',
  sm: 'h-3.5 w-3.5',
  md: 'h-5 w-5',
  lg: 'h-7 w-7',
};

const TONE_CLASSES: Record<SparkleTone, string> = {
  gold: 'text-warm-gold drop-shadow-[0_0_8px_rgba(242,200,121,0.75)]',
  champagne: 'text-champagne drop-shadow-[0_0_8px_rgba(246,227,197,0.65)]',
  blush: 'text-blush drop-shadow-[0_0_8px_rgba(247,207,211,0.65)]',
  lavender: 'text-soft-lavender drop-shadow-[0_0_8px_rgba(185,166,255,0.65)]',
  blue: 'text-sky-300 drop-shadow-[0_0_8px_rgba(125,211,252,0.7)]',
};

/**
 * Decorative four-point twinkling star icon with gentle celestial glow.
 */
export function Sparkle({
  size = 'sm',
  tone = 'gold',
  delaySeconds = 0,
  className,
}: SparkleProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      style={delaySeconds ? { animationDelay: `${delaySeconds}s` } : undefined}
      className={cn(
        'animate-twinkle inline-block shrink-0 select-none',
        SIZE_CLASSES[size],
        TONE_CLASSES[tone],
        className,
      )}
    >
      <path d="M12 1.5L14.2 9.8L22.5 12L14.2 14.2L12 22.5L9.8 14.2L1.5 12L9.8 9.8L12 1.5Z" />
    </svg>
  );
}
