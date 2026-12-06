import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';
import { GlassCard, Reveal, Sparkle } from '@/components/ui';
import { FUTURE_COPY, type MilestoneEra } from '@/content/future';
import { useReducedMotion } from '@/hooks';
import { cn } from '@/lib/cn';
import { MilestoneIllustration } from './MilestoneIllustrations';

gsap.registerPlugin(ScrollTrigger);

const SKY_ROAD_PATH =
  'M 60 12 C 102 125, 18 245, 60 365 C 102 485, 18 605, 60 725 C 102 845, 22 935, 60 992';

const ERA_STYLES: Record<MilestoneEra, string> = {
  soon: 'border-sky-300/40 bg-sky-400/12 text-sky-200',
  'next-year': 'border-soft-lavender/40 bg-soft-lavender/12 text-soft-lavender',
  someday: 'border-warm-gold/45 bg-warm-gold/15 text-warm-gold',
};

/**
 * Illustrated winding night-sky SVG road revealing future milestones from soon to someday.
 */
export function JourneyMapSection() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const roadPathRef = useRef<SVGPathElement | null>(null);
  const travelerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const roadPath = roadPathRef.current;
    const traveler = travelerRef.current;
    if (!wrapper || !roadPath || !traveler) return;

    const length = roadPath.getTotalLength();
    roadPath.style.strokeDasharray = String(length);

    const applyProgress = (progress: number) => {
      const clamped = Math.max(0, Math.min(1, progress));
      roadPath.style.strokeDashoffset = String(length * (1 - clamped));
      const pt = roadPath.getPointAtLength(clamped * length);
      traveler.style.left = `${(pt.x / 120) * 100}%`;
      traveler.style.top = `${(pt.y / 1000) * 100}%`;
    };

    if (reducedMotion) {
      applyProgress(1);
      return;
    }

    applyProgress(0.04);

    const trigger = ScrollTrigger.create({
      trigger: wrapper,
      start: 'top 62%',
      end: 'bottom 68%',
      scrub: true,
      onUpdate: (self) => {
        applyProgress(0.04 + self.progress * 0.96);
      },
    });

    return () => {
      trigger.kill();
    };
  }, [reducedMotion]);

  const { milestones, eraLabels, heading, subheading } = FUTURE_COPY.journey;

  return (
    <section aria-labelledby="future-journey-heading" className="relative">
      <div className="mb-10 text-center">
        <Reveal>
          <h2
            id="future-journey-heading"
            className="font-display text-3xl font-semibold text-champagne sm:text-4xl"
          >
            {heading}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
            {subheading}
          </p>
        </Reveal>
      </div>

      <div ref={wrapperRef} className="relative">
        {/* Winding SVG Road */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-0 w-10 md:left-1/2 md:w-28 md:-translate-x-1/2"
        >
          <svg
            viewBox="0 0 120 1000"
            preserveAspectRatio="none"
            className="h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient id="futureRoadGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.85" />
                <stop offset="50%" stopColor="#B9A6FF" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#F2C879" stopOpacity="0.95" />
              </linearGradient>
            </defs>

            <path
              d={SKY_ROAD_PATH}
              fill="none"
              stroke="rgba(246, 227, 197, 0.12)"
              strokeWidth="2"
              strokeDasharray="6 8"
            />
            <path
              ref={roadPathRef}
              d={SKY_ROAD_PATH}
              fill="none"
              stroke="url(#futureRoadGrad)"
              strokeWidth="2.6"
              strokeLinecap="round"
              style={{
                filter: 'drop-shadow(0 0 10px rgba(125, 211, 252, 0.55))',
              }}
            />
          </svg>

          <div
            ref={travelerRef}
            className="absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300"
            style={{ left: '50%', top: '2%' }}
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-warm-gold/70 bg-midnight/90 shadow-glow-gold">
              <Sparkle size="xs" tone="gold" />
            </span>
          </div>
        </div>

        {/* Milestones */}
        <div className="relative z-10 space-y-6 sm:space-y-10">
          {milestones.map((milestone, index) => {
            const onLeft = index % 2 === 0;
            return (
              <div
                key={milestone.id}
                className="relative pl-12 md:grid md:grid-cols-2 md:items-center md:gap-14 md:pl-0"
              >
                {/* Node beacon aligned along the road */}
                <div
                  aria-hidden="true"
                  className="absolute top-7 left-3.5 flex h-4 w-4 items-center justify-center rounded-full border border-champagne/60 bg-midnight shadow-[0_0_14px_rgba(125,211,252,0.55)] md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-warm-gold" />
                </div>

                <div
                  className={cn(
                    onLeft ? 'md:col-start-1 md:pr-2' : 'md:col-start-2 md:pl-2',
                  )}
                >
                  <Reveal
                    direction={onLeft ? 'right' : 'left'}
                    staggerIndex={Math.min(index, 3)}
                  >
                    <GlassCard
                      tilt
                      glow={milestone.era === 'someday' ? 'gold' : 'none'}
                      padding="md"
                      className="border-champagne/18 bg-deep-plum/60"
                    >
                      <div className="flex items-start gap-4">
                        <div className="shrink-0 rounded-2xl border border-champagne/15 bg-midnight/60 p-2 shadow-inner">
                          <MilestoneIllustration kind={milestone.illustration} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={cn(
                                'rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wider uppercase',
                                ERA_STYLES[milestone.era],
                              )}
                            >
                              {eraLabels[milestone.era]}
                            </span>
                            <span className="text-xs text-ink-muted">
                              {milestone.horizonLabel}
                            </span>
                          </div>

                          <h3 className="mt-2 font-display text-xl font-semibold text-champagne sm:text-2xl">
                            {milestone.title}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                            {milestone.caption}
                          </p>
                        </div>
                      </div>
                    </GlassCard>
                  </Reveal>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
