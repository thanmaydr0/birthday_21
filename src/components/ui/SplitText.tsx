import { motion } from 'framer-motion';
import { useInView, useReducedMotion } from '@/hooks';
import { cn } from '@/lib/cn';

export type SplitMode = 'word' | 'char';
export type SplitHeadingTag = 'h1' | 'h2' | 'h3' | 'p' | 'span';

export interface SplitTextProps {
  text: string;
  as?: SplitHeadingTag;
  by?: SplitMode;
  shimmer?: boolean;
  trigger?: 'inView' | 'mount';
  delay?: number;
  stagger?: number;
  className?: string;
}

const LUXE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Reveals text word-by-word or letter-by-letter with optional celestial shimmer.
 */
export function SplitText({
  text,
  as: Tag = 'p',
  by = 'word',
  shimmer = false,
  trigger = 'inView',
  delay = 0,
  stagger,
  className,
}: SplitTextProps) {
  const [ref, inView] = useInView<HTMLElement>({ once: true, threshold: 0.2 });
  const reducedMotion = useReducedMotion();
  const shouldAnimate = trigger === 'mount' || inView;

  const step = stagger ?? (by === 'char' ? 0.028 : 0.065);
  const words = text.split(' ');

  if (reducedMotion) {
    return (
      <Tag
        ref={ref as never}
        className={cn(shimmer && 'text-celestial-shimmer', className)}
      >
        {text}
      </Tag>
    );
  }

  let charCounter = 0;

  return (
    <Tag
      ref={ref as never}
      aria-label={text}
      className={cn(shimmer && 'text-celestial-shimmer', className)}
    >
      {words.map((word, wordIdx) => {
        const isLastWord = wordIdx === words.length - 1;
        if (by === 'word') {
          return (
            <span key={`${word}-${wordIdx}`} aria-hidden="true" className="inline-block overflow-hidden align-bottom">
              <motion.span
                className="inline-block"
                initial={{ opacity: 0, y: '0.65em', filter: 'blur(4px)' }}
                animate={
                  shouldAnimate
                    ? { opacity: 1, y: '0em', filter: 'blur(0px)' }
                    : { opacity: 0, y: '0.65em', filter: 'blur(4px)' }
                }
                transition={{
                  duration: 0.65,
                  delay: delay + wordIdx * step,
                  ease: LUXE_EASE,
                }}
              >
                {word}
              </motion.span>
              {!isLastWord ? '\u00A0' : null}
            </span>
          );
        }

        const chars = Array.from(word);
        return (
          <span key={`${word}-${wordIdx}`} aria-hidden="true" className="inline-block whitespace-nowrap">
            {chars.map((char, charIdx) => {
              const idx = charCounter++;
              return (
                <motion.span
                  key={`${char}-${charIdx}`}
                  className="inline-block"
                  initial={{ opacity: 0, y: '0.45em', filter: 'blur(3px)' }}
                  animate={
                    shouldAnimate
                      ? { opacity: 1, y: '0em', filter: 'blur(0px)' }
                      : { opacity: 0, y: '0.45em', filter: 'blur(3px)' }
                  }
                  transition={{
                    duration: 0.48,
                    delay: delay + idx * step,
                    ease: LUXE_EASE,
                  }}
                >
                  {char}
                </motion.span>
              );
            })}
            {!isLastWord ? '\u00A0' : null}
          </span>
        );
      })}
    </Tag>
  );
}
