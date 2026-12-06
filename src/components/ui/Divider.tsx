import { cn } from '@/lib/cn';
import { Sparkle } from './Sparkle';

export interface DividerProps {
  className?: string;
}

/**
 * Thin warm-gold horizontal hairline art punctuated by a centered celestial star.
 */
export function Divider({ className }: DividerProps) {
  return (
    <div
      role="separator"
      className={cn('my-6 flex w-full items-center justify-center gap-3', className)}
    >
      <span
        aria-hidden="true"
        className="h-px flex-1 bg-gradient-to-r from-transparent via-warm-gold/45 to-warm-gold/75"
      />
      <span aria-hidden="true" className="h-1 w-1 rounded-full bg-rose-gold/70" />
      <Sparkle size="sm" tone="gold" />
      <span aria-hidden="true" className="h-1 w-1 rounded-full bg-rose-gold/70" />
      <span
        aria-hidden="true"
        className="h-px flex-1 bg-gradient-to-l from-transparent via-warm-gold/45 to-warm-gold/75"
      />
    </div>
  );
}
