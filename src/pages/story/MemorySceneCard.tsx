import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, useState } from 'react';
import { GlassCard, SmartImage, Sparkle, SplitText } from '@/components/ui';
import { STORY_COPY, type StoryMemory } from '@/content/story';
import { useInView, useMediaQuery, usePhotos, useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';
import { cn } from '@/lib/cn';
import { useProgress } from '@/lib/progress';
import { discoverSecret } from '@/lib/secrets';

gsap.registerPlugin(ScrollTrigger);

export interface MemorySceneCardProps {
  memory: StoryMemory;
  index: number;
  onActivateEra: (memory: StoryMemory, index: number) => void;
}

/**
 * Individual timeline memory scene with giant faded numerals, photo mask reveal, parallax, and handwritten note.
 */
export function MemorySceneCard({
  memory,
  index,
  onActivateEra,
}: MemorySceneCardProps) {
  const photosApi = usePhotos();
  const reducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 768px)', false);
  const foundSecrets = useProgress((s) => s.foundSecrets);

  const sectionRef = useRef<HTMLElement | null>(null);
  const photoMaskRef = useRef<HTMLDivElement | null>(null);
  const photoParallaxRef = useRef<HTMLDivElement | null>(null);
  const numeralRef = useRef<HTMLSpanElement | null>(null);

  const [inViewRef, isInView] = useInView({ threshold: 0.22, once: true });
  const [secretFound, setSecretFound] = useState(() =>
    foundSecrets.includes('story-margin-star'),
  );

  const photo = photosApi.byId(memory.photoId) ?? photosApi.hero();
  const isReversed = index % 2 === 1;

  // Desktop GSAP ScrollTrigger mask reveal, parallax, and era mood activation
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof window === 'undefined') return;

    if (!isDesktop || reducedMotion) {
      if (typeof IntersectionObserver === 'undefined') return;
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            onActivateEra(memory, index);
          }
        },
        { threshold: 0.48 },
      );
      obs.observe(section);
      return () => {
        obs.disconnect();
      };
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top 52%',
        end: 'bottom 48%',
        onEnter: () => onActivateEra(memory, index),
        onEnterBack: () => onActivateEra(memory, index),
      });

      if (photoMaskRef.current) {
        gsap.fromTo(
          photoMaskRef.current,
          { clipPath: 'inset(12% 4% 12% 4% round 1.5rem)', opacity: 0.45 },
          {
            clipPath: 'inset(0% 0% 0% 0% round 1.5rem)',
            opacity: 1,
            duration: 1.05,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 76%',
              once: true,
            },
          },
        );
      }

      if (photoParallaxRef.current) {
        gsap.fromTo(
          photoParallaxRef.current,
          { yPercent: -6, scale: 1.09 },
          {
            yPercent: 6,
            scale: 1.09,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      }

      if (numeralRef.current) {
        gsap.fromTo(
          numeralRef.current,
          { y: 26 },
          {
            y: -26,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      }
    }, section);

    return () => {
      ctx.revert();
    };
  }, [index, isDesktop, memory, onActivateEra, reducedMotion]);

  const handleSecretTap = () => {
    audioEngine.start();
    discoverSecret('story-margin-star');
    setSecretFound(true);
    if (!reducedMotion) {
      void confetti({
        particleCount: 28,
        spread: 55,
        origin: { y: 0.6 },
        colors: ['#F2C879', '#7DD3FC', '#F7CFD3'],
        disableForReducedMotion: true,
      });
    }
  };

  const displayAspect = photo
    ? Math.max(0.76, Math.min(1.38, photo.aspectRatio))
    : 0.85;

  return (
    <article
      id={`memory-${memory.id}`}
      ref={(el) => {
        sectionRef.current = el;
        inViewRef.current = el as HTMLDivElement | null;
      }}
      aria-labelledby={`memory-title-${memory.id}`}
      className="relative py-12 pl-9 sm:py-20 md:pl-0"
    >
      {/* Giant Faded Background Numeral */}
      <span
        ref={numeralRef}
        aria-hidden="true"
        className={cn(
          'font-display pointer-events-none absolute -top-2 z-0 text-[5.75rem] leading-none font-semibold text-champagne/[0.06] select-none sm:text-[9.5rem]',
          isReversed ? 'right-4 md:left-8 md:right-auto' : 'right-4 md:right-8',
        )}
      >
        {memory.numeral}
      </span>

      <div
        className={cn(
          'relative z-10 grid items-center gap-6 md:grid-cols-2 md:gap-12',
          isReversed && 'md:[&>*:first-child]:order-2',
        )}
      >
        {/* Photo Frame */}
        <motion.div
          ref={photoMaskRef}
          initial={
            isDesktop || reducedMotion
              ? undefined
              : { opacity: 0, y: 18, scale: 0.98 }
          }
          animate={
            isDesktop || reducedMotion
              ? undefined
              : isInView
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 18, scale: 0.98 }
          }
          transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden rounded-3xl border border-champagne/22 bg-deep-plum/60 shadow-glass"
        >
          {photo ? (
            <div ref={photoParallaxRef} className="w-full will-change-transform">
              <SmartImage
                photo={photo}
                aspectRatio={displayAspect}
                sizes="(max-width: 768px) 88vw, 46vw"
                className="w-full"
              />
            </div>
          ) : null}
        </motion.div>

        {/* Story & Handwritten Margin Note */}
        <GlassCard padding="lg" className="relative">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs tracking-[0.2em] text-warm-gold uppercase">
            <Sparkle size="xs" tone="gold" />
            <span>{memory.dateLabel}</span>
            <span className="text-ink-muted">·</span>
            <span className="text-rose-gold">{memory.eraLabel}</span>
          </div>

          <h2
            id={`memory-title-${memory.id}`}
            className="font-display text-3xl font-semibold text-champagne sm:text-4xl"
          >
            {memory.title}
          </h2>

          <div className="mt-4">
            <SplitText
              as="p"
              text={memory.story}
              by="word"
              stagger={0.025}
              className="text-sm leading-relaxed text-ink-secondary sm:text-base"
            />
          </div>

          {/* Handwritten Margin Note + Optional Hidden Secret Star */}
          <div className="mt-6 flex items-start gap-2.5 border-l-2 border-warm-gold/45 pl-3.5">
            <p className="font-hand -rotate-1 text-xl leading-snug text-rose-gold sm:text-2xl">
              {memory.marginNote}
            </p>
            {memory.hasSecretStar ? (
              <button
                type="button"
                onClick={handleSecretTap}
                aria-label={STORY_COPY.secretStarAriaLabel}
                className="mt-1 inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-125 active:scale-90 focus-visible:outline-2 focus-visible:outline-warm-gold"
              >
                <Sparkle
                  size="sm"
                  tone={secretFound ? 'blue' : 'gold'}
                />
              </button>
            ) : null}
          </div>

          {memory.hasSecretStar && secretFound && memory.secretWhisper ? (
            <p className="mt-3 text-xs font-medium text-sky-300">
              {memory.secretWhisper}
            </p>
          ) : null}
        </GlassCard>
      </div>
    </article>
  );
}
