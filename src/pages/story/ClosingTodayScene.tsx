import { ArrowRight, Compass } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getNext } from '@/app/chapters';
import { Button, Divider, GlassCard, Sparkle, SplitText } from '@/components/ui';
import { SITE_CONFIG } from '@/content/config';
import { STORY_COPY } from '@/content/story';
import { useInView, useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';

function computeTotalDaysSince(startIso: string): number {
  const start = new Date(`${startIso}T00:00:00`);
  if (Number.isNaN(start.getTime())) return 0;
  const diffMs = Math.max(0, Date.now() - start.getTime());
  return Math.floor(diffMs / 86_400_000);
}

/**
 * Closing scene "And today...": animated days-since-we-met counter and guided next-chapter CTA.
 */
export function ClosingTodayScene() {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [ref, isInView] = useInView({ threshold: 0.25, once: true });

  const targetDays = useMemo(
    () => computeTotalDaysSince(SITE_CONFIG.startDate),
    [],
  );
  const [displayDays, setDisplayDays] = useState(0);

  useEffect(() => {
    if (!isInView || reducedMotion) return;

    const durationMs = 1350;
    const startAt = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - startAt) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayDays(Math.round(eased * targetDays));
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [isInView, reducedMotion, targetDays]);

  const shownDays = reducedMotion ? targetDays : displayDays;

  const nextChapter = getNext('story');
  const ctaLabel = nextChapter
    ? `${STORY_COPY.closing.nextChapterCtaPrefix} ${nextChapter.title}`
    : STORY_COPY.closing.fallbackHomeCta;
  const ctaRoute = nextChapter?.route ?? '/home';

  return (
    <section
      id="story-closing"
      ref={ref}
      aria-labelledby="story-closing-title"
      className="mx-auto mt-12 w-full max-w-2xl pb-12 text-center sm:mt-20"
    >
      <GlassCard tilt glow="gold" padding="lg">
        <div className="mb-3 flex items-center justify-center gap-2 text-xs tracking-[0.22em] text-warm-gold uppercase">
          <Sparkle size="xs" tone="gold" />
          <span>{STORY_COPY.closing.eyebrow}</span>
          <Sparkle size="xs" tone="blush" delaySeconds={0.8} />
        </div>

        <SplitText
          as="h2"
          text={STORY_COPY.closing.title}
          shimmer
          className="font-display text-4xl font-semibold sm:text-5xl"
        />

        <div className="my-7 rounded-2xl border border-champagne/20 bg-midnight/55 px-5 py-6">
          <p className="text-xs tracking-[0.18em] text-ink-muted uppercase">
            {STORY_COPY.closing.daysPrefix}
          </p>
          <p
            id="story-closing-title"
            className="font-display my-1 text-6xl font-semibold text-warm-gold tabular-nums sm:text-7xl"
          >
            {shownDays}
          </p>
          <p className="text-sm text-champagne">
            {STORY_COPY.closing.daysSuffix}
          </p>
        </div>

        <p className="mx-auto max-w-lg text-sm leading-relaxed text-ink-secondary sm:text-base">
          {STORY_COPY.closing.reflection}
        </p>

        <Divider />

        <p className="font-hand text-2xl text-rose-gold sm:text-3xl">
          {STORY_COPY.closing.signature}
        </p>

        <div className="mt-7 flex justify-center">
          <Button
            variant="glow"
            size="lg"
            leftIcon={<Compass className="h-4 w-4" />}
            rightIcon={<ArrowRight className="h-4 w-4" />}
            onClick={() => {
              audioEngine.playSfx('chime');
              void navigate(ctaRoute);
            }}
          >
            {ctaLabel}
          </Button>
        </div>
      </GlassCard>
    </section>
  );
}
