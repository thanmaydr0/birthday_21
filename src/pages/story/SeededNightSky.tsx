import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useMemo } from 'react';
import { GlassCard, Reveal, Sparkle, SplitText } from '@/components/ui';
import { SITE_CONFIG } from '@/content/config';
import { STORY_COPY } from '@/content/story';
import { useReducedMotion } from '@/hooks';

function hashDateSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface BgStar {
  cx: number;
  cy: number;
  r: number;
  opacity: number;
}

const US_HEART_STARS: ReadonlyArray<{ x: number; y: number }> = [
  { x: 50, y: 40 },
  { x: 42, y: 31 },
  { x: 32, y: 33 },
  { x: 28, y: 43 },
  { x: 36, y: 57 },
  { x: 50, y: 71 },
  { x: 64, y: 57 },
  { x: 72, y: 43 },
  { x: 68, y: 33 },
  { x: 58, y: 31 },
];

const US_HEART_EDGES: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [8, 9],
  [9, 0],
];

/**
 * Opening scene "The sky that night": star field seeded by startDate with glowing "us" heart constellation.
 */
export function SeededNightSky({ onScrollHintClick }: { onScrollHintClick: () => void }) {
  const reducedMotion = useReducedMotion();

  const bgStars = useMemo<readonly BgStar[]>(() => {
    const rng = createMulberry32(hashDateSeed(SITE_CONFIG.startDate));
    return Array.from({ length: 84 }, () => ({
      cx: 4 + rng() * 92,
      cy: 4 + rng() * 92,
      r: 0.25 + rng() * 0.55,
      opacity: 0.25 + rng() * 0.55,
    }));
  }, []);

  return (
    <section
      id="story-opening"
      aria-labelledby="story-opening-title"
      className="mx-auto flex w-full max-w-4xl flex-col items-center pt-6 pb-16 text-center sm:pt-10 sm:pb-24"
    >
      <Reveal direction="down">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-champagne/20 bg-deep-plum/60 px-4 py-1.5 text-xs tracking-[0.22em] text-warm-gold uppercase backdrop-blur-md">
          <Sparkle size="xs" tone="gold" />
          <span>{STORY_COPY.opening.eyebrow}</span>
          <Sparkle size="xs" tone="blush" delaySeconds={0.8} />
        </div>
      </Reveal>

      <SplitText
        as="h1"
        text={STORY_COPY.opening.title}
        by="word"
        shimmer
        trigger="mount"
        className="font-display text-4xl font-semibold sm:text-6xl"
      />

      <Reveal delay={0.18}>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
          {STORY_COPY.opening.subtitle}
        </p>
      </Reveal>

      {/* Deterministic Seeded Sky + "us" Heart Constellation */}
      <Reveal delay={0.28} className="mt-8 w-full max-w-lg">
        <GlassCard glow="gold" padding="md" className="overflow-hidden">
          <div className="relative aspect-[1.25] w-full overflow-hidden rounded-2xl border border-champagne/15 bg-midnight/70">
            <svg viewBox="0 0 100 100" aria-hidden="true" className="h-full w-full">
              <defs>
                <radialGradient id="storySkyAura" cx="50%" cy="50%" r="55%">
                  <stop offset="0%" stopColor="rgba(242, 200, 121, 0.2)" />
                  <stop offset="50%" stopColor="rgba(125, 211, 252, 0.08)" />
                  <stop offset="100%" stopColor="transparent" />
                </radialGradient>
              </defs>

              <rect width="100" height="100" fill="url(#storySkyAura)" />

              {/* Seeded stars from 2026-01-21 */}
              {bgStars.map((star, idx) => (
                <circle
                  key={idx}
                  cx={star.cx}
                  cy={star.cy}
                  r={star.r}
                  fill={idx % 5 === 0 ? '#7DD3FC' : '#F6E3C5'}
                  opacity={star.opacity}
                />
              ))}

              {/* Heart-shaped constellation edges */}
              {US_HEART_EDGES.map(([fromIdx, toIdx], idx) => {
                const a = US_HEART_STARS[fromIdx];
                const b = US_HEART_STARS[toIdx];
                if (!a || !b) return null;
                return (
                  <motion.line
                    key={`${fromIdx}-${toIdx}`}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke="#F2C879"
                    strokeWidth="0.6"
                    strokeLinecap="round"
                    initial={reducedMotion ? { pathLength: 1, opacity: 0.85 } : { pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.85 }}
                    transition={{
                      duration: reducedMotion ? 0.01 : 0.7,
                      delay: reducedMotion ? 0 : 0.35 + idx * 0.14,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />
                );
              })}

              {/* Heart stars */}
              {US_HEART_STARS.map((star, idx) => (
                <motion.circle
                  key={idx}
                  cx={star.x}
                  cy={star.y}
                  r={1.55}
                  fill="#F6E3C5"
                  initial={reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    duration: reducedMotion ? 0.01 : 0.45,
                    delay: reducedMotion ? 0 : 0.25 + idx * 0.12,
                  }}
                  style={{ filter: 'drop-shadow(0 0 4px rgba(242, 200, 121, 0.95))' }}
                />
              ))}
            </svg>

            <span className="font-hand pointer-events-none absolute inset-0 flex items-center justify-center text-3xl text-champagne drop-shadow-[0_0_12px_rgba(242,200,121,0.55)]">
              {STORY_COPY.opening.constellationLabel}
            </span>
          </div>

          <p className="mt-3 text-[11px] tracking-[0.14em] text-ink-muted uppercase">
            {STORY_COPY.opening.stylizedCaption}
          </p>
        </GlassCard>
      </Reveal>

      <button
        type="button"
        onClick={onScrollHintClick}
        className="mt-8 inline-flex cursor-pointer flex-col items-center gap-1.5 text-xs tracking-[0.2em] text-warm-gold uppercase transition-opacity hover:opacity-80"
      >
        <span>{STORY_COPY.opening.scrollPrompt}</span>
        <ChevronDown className={reducedMotion ? 'h-4 w-4' : 'h-4 w-4 animate-bounce'} />
      </button>
    </section>
  );
}
