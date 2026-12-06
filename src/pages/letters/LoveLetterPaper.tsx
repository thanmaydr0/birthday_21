import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button, Divider, GlassCard, SmartImage, Sparkle } from '@/components/ui';
import { LETTERS_COPY, type LetterMarginPolaroid } from '@/content/letter';
import { useInView, useMediaQuery, usePhotos, useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';
import { cn } from '@/lib/cn';
import { useProgress } from '@/lib/progress';

gsap.registerPlugin(ScrollTrigger);

function punctuationDelay(ch: string, prev: string): number {
  if (ch === '.' || ch === '!' || ch === '?') return 240;
  if (ch === ',' || ch === '—' || ch === ';') return 130;
  if (prev === ' ') return 36;
  return 22 + Math.floor(Math.random() * 14);
}

function TypewriterParagraph({
  text,
  canStart,
  forceReveal,
  onDone,
}: {
  text: string;
  canStart: boolean;
  forceReveal: boolean;
  onDone: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const [inViewRef, isInView] = useInView({ threshold: 0.2, once: true });
  const [charCount, setCharCount] = useState(0);
  const doneSentRef = useRef(false);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  const shouldInstant = reducedMotion || forceReveal;

  useEffect(() => {
    if (shouldInstant) {
      if (!doneSentRef.current) {
        doneSentRef.current = true;
        onDoneRef.current();
      }
      return;
    }

    if (!canStart || !isInView) return;

    let index = charCount;
    let timerId = 0;
    let active = true;

    const step = () => {
      if (!active) return;
      if (index >= text.length) {
        if (!doneSentRef.current) {
          doneSentRef.current = true;
          onDoneRef.current();
        }
        return;
      }

      index += 1;
      setCharCount(index);
      const ch = text[index - 1] ?? '';
      const prev = text[index - 2] ?? '';
      if (index % 3 === 1 && ch.trim() !== '') {
        audioEngine.playSfx('keytap');
      }

      timerId = window.setTimeout(step, punctuationDelay(ch, prev));
    };

    timerId = window.setTimeout(step, 80);

    return () => {
      active = false;
      window.clearTimeout(timerId);
    };
    // Intentionally start/resume from current charCount when unlocked
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canStart, isInView, shouldInstant, text]);

  const displayedCount = shouldInstant ? text.length : charCount;
  const isTypingNow = !shouldInstant && canStart && isInView && displayedCount < text.length;

  return (
    <p
      ref={inViewRef}
      aria-label={text}
      className="min-h-6 text-base leading-[1.82] text-champagne/92 sm:text-[1.08rem]"
    >
      {text.slice(0, displayedCount)}
      {isTypingNow ? (
        <span
          aria-hidden="true"
          className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-warm-gold align-middle"
        />
      ) : null}
    </p>
  );
}

function MarginPolaroid({
  item,
  index,
}: {
  item: LetterMarginPolaroid;
  index: number;
}) {
  const photosApi = usePhotos();
  const reducedMotion = useReducedMotion();
  const isWide = useMediaQuery('(min-width: 1024px)', false);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const photo = photosApi.byId(item.photoId) ?? photosApi.hero();

  useEffect(() => {
    const el = cardRef.current;
    if (!el || !isWide || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: index % 2 === 0 ? 22 : -18 },
        {
          y: index % 2 === 0 ? -26 : 24,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
    }, el);

    return () => {
      ctx.revert();
    };
  }, [index, isWide, reducedMotion]);

  if (!photo) return null;

  return (
    <div
      ref={cardRef}
      className={cn(
        'relative mx-auto w-44 rounded-lg bg-[#FAF4EA] p-2 pb-6 text-midnight shadow-[0_16px_38px_-12px_rgba(0,0,0,0.85)] sm:w-48',
        item.side === 'left' ? '-rotate-3' : 'rotate-3',
      )}
    >
      {/* Translucent warm washi tape */}
      <span
        aria-hidden="true"
        className="absolute -top-2.5 left-1/2 h-4 w-14 -translate-x-1/2 -rotate-2 rounded-xs bg-warm-gold/45 backdrop-blur-xs"
      />
      <SmartImage
        photo={photo}
        aspectRatio={1}
        sizes="192px"
        className="w-full rounded-xs"
      />
      <p className="font-hand mt-1.5 text-center text-base text-[#1B1030]">
        {item.caption}
      </p>
    </div>
  );
}

function AnimatedSignature({ name }: { name: string }) {
  const reducedMotion = useReducedMotion();
  const [ref, isInView] = useInView({ threshold: 0.35, once: true });

  return (
    <div ref={ref} className="mt-8 flex flex-col items-end">
      <svg
        viewBox="0 0 280 86"
        aria-label={name}
        className="h-20 w-56 overflow-visible sm:w-64"
      >
        {/* Calligraphic stroke-dash signature curve ("Thanmay") */}
        <motion.path
          d="M 18 32 C 42 26, 72 22, 92 26 M 54 25 C 50 48, 44 64, 42 72 M 66 56 C 72 34, 78 24, 80 58 C 84 44, 92 42, 96 58 C 102 44, 114 44, 118 58 C 122 44, 134 44, 138 58 C 144 44, 154 44, 158 58 C 166 44, 178 44, 182 58 C 190 48, 198 62, 206 46 C 212 36, 200 78, 186 78 C 196 64, 224 54, 250 52"
          fill="none"
          stroke="#F2C879"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
          animate={isInView ? { pathLength: 1 } : { pathLength: 0 }}
          transition={{
            duration: reducedMotion ? 0.01 : 2.1,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ filter: 'drop-shadow(0 0 8px rgba(242, 200, 121, 0.6))' }}
        />
        {/* Tiny heart flourish */}
        <motion.path
          d="M 254 40 C 250 34, 242 36, 244 42 C 246 47, 254 50, 254 50 C 254 50, 262 47, 264 42 C 266 36, 258 34, 254 40 Z"
          fill="none"
          stroke="#E8A0A8"
          strokeWidth="2"
          strokeLinecap="round"
          initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
          animate={isInView ? { pathLength: 1 } : { pathLength: 0 }}
          transition={{
            duration: reducedMotion ? 0.01 : 0.75,
            delay: reducedMotion ? 0 : 1.7,
          }}
        />
      </svg>
      <span className="font-hand -mt-2 text-2xl text-warm-gold">{name}</span>
      <p className="font-hand mt-2 text-lg text-rose-gold">
        {LETTERS_COPY.letter.postscript}
      </p>
    </div>
  );
}

/**
 * Part A of Letters: wax-sealed love letter unfolding into scroll-paced typewriter paper with margin polaroids.
 */
export function LoveLetterPaper() {
  const reducedMotion = useReducedMotion();
  const letterUnsealed = useProgress((s) => s.letterUnsealed);
  const setLetterUnsealed = useProgress((s) => s.setLetterUnsealed);

  const [unlockedParagraph, setUnlockedParagraph] = useState(0);
  const [revealAll, setRevealAll] = useState(false);

  const handleBreakSeal = () => {
    audioEngine.start();
    audioEngine.playSfx('paper');
    audioEngine.playSfx('sparkle');
    setLetterUnsealed(true);
    if (!reducedMotion) {
      void confetti({
        particleCount: 32,
        spread: 65,
        origin: { y: 0.48 },
        colors: ['#F2C879', '#E8A0A8', '#F6E3C5'],
        disableForReducedMotion: true,
      });
    }
  };

  if (!letterUnsealed) {
    return (
      <div className="mx-auto max-w-md py-6 text-center">
        <GlassCard tilt glow="gold" padding="lg">
          <p className="font-hand text-3xl text-rose-gold">
            {LETTERS_COPY.seal.addressedTo}
          </p>
          <p className="mt-2 text-sm text-ink-secondary">
            {LETTERS_COPY.seal.prompt}
          </p>

          <div className="my-8 flex justify-center">
            <button
              type="button"
              onClick={handleBreakSeal}
              aria-label={LETTERS_COPY.seal.buttonLabel}
              className="group relative flex h-24 w-24 cursor-pointer items-center justify-center rounded-full border border-champagne/45 shadow-[0_0_28px_rgba(232,160,168,0.5)] transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-warm-gold"
              style={{
                background:
                  'radial-gradient(circle at 35% 30%, #F7CFD3 0%, #D96B84 42%, #8F2B4D 90%)',
              }}
            >
              <span className="font-display text-sm font-semibold tracking-widest text-champagne">
                {LETTERS_COPY.seal.monogram}
              </span>
            </button>
          </div>

          <Button
            variant="glow"
            leftIcon={<Sparkles className="h-4 w-4" />}
            onClick={handleBreakSeal}
          >
            {LETTERS_COPY.seal.buttonLabel}
          </Button>
        </GlassCard>
      </div>
    );
  }

  const allParagraphsComplete =
    revealAll ||
    reducedMotion ||
    unlockedParagraph >= LETTERS_COPY.letter.paragraphs.length;

  return (
    <div className="relative mx-auto max-w-5xl">
      {/* Desktop Margin Polaroids */}
      <div className="pointer-events-none hidden lg:block">
        {LETTERS_COPY.marginPolaroids.map((item, idx) => (
          <div
            key={item.photoId}
            className={cn(
              'pointer-events-auto absolute z-20',
              item.side === 'left' ? 'left-0' : 'right-0',
              idx === 0 ? 'top-14' : idx === 1 ? 'top-[42%]' : 'bottom-20',
            )}
          >
            <MarginPolaroid item={item} index={idx} />
          </div>
        ))}
      </div>

      {/* Central Paper-meets-Glass Letter Sheet */}
      <motion.div
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0.01 : 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-2xl"
      >
        <GlassCard glow="gold" padding="lg" className="relative bg-deep-plum/72 sm:p-11">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-champagne/15 pb-4">
            <span className="font-hand text-2xl text-warm-gold sm:text-3xl">
              {LETTERS_COPY.letter.salutation}
            </span>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-ink-muted">
                {LETTERS_COPY.letter.dateHeader}
              </span>
              {!allParagraphsComplete ? (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setRevealAll(true)}
                >
                  {LETTERS_COPY.letter.revealAllCta}
                </Button>
              ) : null}
            </div>
          </div>

          <div className="space-y-6">
            {LETTERS_COPY.letter.paragraphs.map((paragraph, idx) => (
              <TypewriterParagraph
                key={idx}
                text={paragraph}
                canStart={idx <= unlockedParagraph}
                forceReveal={revealAll}
                onDone={() =>
                  setUnlockedParagraph((prev) => Math.max(prev, idx + 1))
                }
              />
            ))}
          </div>

          <Divider className="my-8" />

          <p className="font-display text-xl font-medium text-champagne italic sm:text-2xl">
            {LETTERS_COPY.letter.closingLine}
          </p>

          <AnimatedSignature name={LETTERS_COPY.letter.signatureName} />
        </GlassCard>
      </motion.div>

      {/* Mobile / Tablet Polaroid Trio neatly nestled below letter */}
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3 lg:hidden">
        {LETTERS_COPY.marginPolaroids.map((item, idx) => (
          <MarginPolaroid key={item.photoId} item={item} index={idx} />
        ))}
      </div>

      <Sparkle size="sm" tone="gold" className="mx-auto mt-6 block" />
    </div>
  );
}
