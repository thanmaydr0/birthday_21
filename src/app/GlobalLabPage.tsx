import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Compass, Music, Sparkles, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AudioControl,
  Button,
  Divider,
  GlassCard,
  Reveal,
  Sparkle,
  SplitText,
} from '@/components/ui';
import { GLOBAL_LAB_COPY } from '@/content/universe';
import { useQuality, useReducedMotion } from '@/hooks';
import { useAudio } from '@/lib/audio';
import { applyChapterMood } from '@/lib/mood';
import { useProgress } from '@/lib/progress';
import { discoverSecret } from '@/lib/secrets';

gsap.registerPlugin(ScrollTrigger);

export function LabDummyRoute({ variant }: { variant: 'alpha' | 'beta' }) {
  const navigate = useNavigate();
  const isAlpha = variant === 'alpha';
  const moodPreset = isAlpha
    ? GLOBAL_LAB_COPY.moods[1]?.mood
    : GLOBAL_LAB_COPY.moods[2]?.mood;

  useEffect(() => {
    if (moodPreset) applyChapterMood(moodPreset);
    useProgress.getState().markVisited(isAlpha ? 'story' : 'gallery');
  }, [isAlpha, moodPreset]);

  return (
    <main
      id="main-content"
      className="min-h-dvh-safe mx-auto flex w-full max-w-2xl items-center justify-center px-4 pt-24 pb-28 sm:px-8"
    >
      <Reveal className="w-full">
        <GlassCard tilt glow={isAlpha ? 'rose' : 'gold'} padding="lg" className="text-center">
          <div className="mb-3 flex items-center justify-center gap-2 text-xs tracking-[0.2em] text-warm-gold uppercase">
            <Sparkle size="xs" tone="gold" />
            <span>{GLOBAL_LAB_COPY.eyebrow}</span>
            <Sparkle size="xs" tone="blush" />
          </div>
          <SplitText
            as="h1"
            text={isAlpha ? GLOBAL_LAB_COPY.routes.alphaTitle : GLOBAL_LAB_COPY.routes.betaTitle}
            shimmer
            trigger="mount"
            className="font-display text-4xl font-semibold sm:text-5xl"
          />
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-secondary sm:text-base">
            {isAlpha
              ? GLOBAL_LAB_COPY.routes.alphaSubtitle
              : GLOBAL_LAB_COPY.routes.betaSubtitle}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button
              variant="glow"
              onClick={() => {
                void navigate(isAlpha ? '/__lab/beta' : '/__lab/alpha');
              }}
            >
              {isAlpha ? GLOBAL_LAB_COPY.routes.goBeta : GLOBAL_LAB_COPY.routes.goAlpha}
            </Button>
            <Button
              variant="glass"
              onClick={() => {
                void navigate('/__lab');
              }}
            >
              {GLOBAL_LAB_COPY.routes.backToLab}
            </Button>
          </div>
        </GlassCard>
      </Reveal>
    </main>
  );
}

/**
 * Dev-only global cosmos playground at `/__lab` verifying backdrop, quality, audio, transitions, and nav.
 */
export default function GlobalLabPage() {
  const navigate = useNavigate();
  const quality = useQuality();
  const audio = useAudio();
  const reducedMotion = useReducedMotion();
  const lovePoints = useProgress((s) => s.lovePoints);
  const visitedChapters = useProgress((s) => s.visitedChapters);
  const [activeMoodId, setActiveMoodId] = useState(
    GLOBAL_LAB_COPY.moods[0]?.id ?? 'midnight',
  );
  const scrollCardRef = useRef<HTMLDivElement | null>(null);
  const scrollBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    useProgress.getState().markVisited('home');
  }, []);

  useEffect(() => {
    if (reducedMotion || !scrollCardRef.current || !scrollBarRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        scrollBarRef.current,
        { scaleX: 0.08 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: scrollCardRef.current,
            start: 'top 80%',
            end: 'bottom 30%',
            scrub: true,
          },
        },
      );
    }, scrollCardRef);

    return () => {
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <main
      id="main-content"
      className="min-h-dvh-safe mx-auto w-full max-w-4xl px-4 pt-24 pb-32 sm:px-8 sm:pt-28"
    >
      <header className="text-center">
        <Reveal direction="down">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-champagne/20 bg-deep-plum/60 px-4 py-1.5 text-xs tracking-[0.22em] text-warm-gold uppercase backdrop-blur-md">
            <Sparkle size="xs" tone="gold" />
            <span>{GLOBAL_LAB_COPY.eyebrow}</span>
            <Sparkle size="xs" tone="blush" delaySeconds={0.8} />
          </div>
        </Reveal>

        <SplitText
          as="h1"
          text={GLOBAL_LAB_COPY.title}
          by="word"
          shimmer
          trigger="mount"
          className="font-display text-4xl font-semibold sm:text-6xl"
        />

        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
          {GLOBAL_LAB_COPY.subtitle}
        </p>
      </header>

      <Divider className="my-8" />

      <div className="grid gap-6">
        {/* 1. Mood Switcher */}
        <Reveal>
          <GlassCard padding="lg">
            <h2 className="font-display mb-4 text-2xl font-semibold text-champagne">
              {GLOBAL_LAB_COPY.moodSectionTitle}
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {GLOBAL_LAB_COPY.moods.map((preset) => (
                <Button
                  key={preset.id}
                  size="sm"
                  variant={activeMoodId === preset.id ? 'glow' : 'glass'}
                  onClick={() => {
                    setActiveMoodId(preset.id);
                    applyChapterMood(preset.mood);
                    audio.playSfx('chime');
                  }}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </GlassCard>
        </Reveal>

        {/* 2. Quality & Progress */}
        <Reveal>
          <GlassCard padding="lg">
            <h2 className="font-display mb-4 text-2xl font-semibold text-champagne">
              {GLOBAL_LAB_COPY.qualitySectionTitle}
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: GLOBAL_LAB_COPY.qualityLabels.tier, value: quality.tier.toUpperCase() },
                { label: GLOBAL_LAB_COPY.qualityLabels.fps, value: quality.fps },
                {
                  label: GLOBAL_LAB_COPY.qualityLabels.webgl,
                  value: quality.webglSupported ? 'ON' : '2D',
                },
                {
                  label: GLOBAL_LAB_COPY.qualityLabels.bloom,
                  value: quality.enableBloom ? 'ON' : 'OFF',
                },
                { label: GLOBAL_LAB_COPY.qualityLabels.stars, value: quality.starCount },
                { label: GLOBAL_LAB_COPY.qualityLabels.progressPoints, value: lovePoints },
                {
                  label: GLOBAL_LAB_COPY.qualityLabels.visitedCount,
                  value: visitedChapters.length,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-champagne/15 bg-midnight/45 p-3 text-center"
                >
                  <p className="font-display text-2xl font-semibold text-warm-gold">
                    {item.value}
                  </p>
                  <p className="mt-0.5 text-[11px] tracking-wider text-ink-muted uppercase">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>

            {!quality.forcedLow ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {(['low', 'medium', 'high'] as const).map((tierName) => (
                  <Button
                    key={tierName}
                    size="sm"
                    variant={quality.tier === tierName ? 'glow' : 'ghost'}
                    onClick={() => quality.setTier(tierName)}
                  >
                    {tierName}
                  </Button>
                ))}
              </div>
            ) : null}
          </GlassCard>
        </Reveal>

        {/* 3. Audio & SFX */}
        <Reveal>
          <GlassCard padding="lg">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold text-champagne">
                {GLOBAL_LAB_COPY.audioSectionTitle}
              </h2>
              <AudioControl />
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Button
                size="sm"
                variant="glow"
                leftIcon={<Music className="h-3.5 w-3.5" />}
                onClick={audio.toggleMute}
              >
                {GLOBAL_LAB_COPY.audioActions.toggleAudio}
              </Button>
              <Button
                size="sm"
                variant={audio.ducked ? 'glow' : 'glass'}
                leftIcon={<Volume2 className="h-3.5 w-3.5" />}
                onClick={() => audio.setDucking(!audio.ducked)}
              >
                {GLOBAL_LAB_COPY.audioActions.toggleDuck}
              </Button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {GLOBAL_LAB_COPY.audioActions.sfxLabels.map((sfx) => (
                <Button
                  key={sfx.id}
                  size="sm"
                  variant="glass"
                  onClick={() => audio.playSfx(sfx.id)}
                >
                  {sfx.label}
                </Button>
              ))}
            </div>
          </GlassCard>
        </Reveal>

        {/* 4. Transitions */}
        <Reveal>
          <GlassCard padding="lg">
            <h2 className="font-display mb-4 text-2xl font-semibold text-champagne">
              {GLOBAL_LAB_COPY.transitionSectionTitle}
            </h2>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="glow"
                rightIcon={<ArrowRight className="h-4 w-4" />}
                onClick={() => {
                  void navigate('/__lab/alpha');
                }}
              >
                {GLOBAL_LAB_COPY.routes.goAlpha}
              </Button>
              <Button
                variant="glass"
                rightIcon={<Compass className="h-4 w-4" />}
                onClick={() => {
                  void navigate('/__lab/beta');
                }}
              >
                {GLOBAL_LAB_COPY.routes.goBeta}
              </Button>
            </div>
          </GlassCard>
        </Reveal>

        {/* 5. Secret Trigger */}
        <Reveal>
          <GlassCard padding="lg">
            <h2 className="font-display mb-4 text-2xl font-semibold text-champagne">
              {GLOBAL_LAB_COPY.secretSectionTitle}
            </h2>
            <Button
              variant="glow"
              leftIcon={<Sparkles className="h-4 w-4" />}
              onClick={() => {
                discoverSecret('lab-north-star');
              }}
            >
              {GLOBAL_LAB_COPY.secretButtonLabel}
            </Button>
          </GlassCard>
        </Reveal>

        {/* 6. Lenis + ScrollTrigger test */}
        <div ref={scrollCardRef} className="py-6">
          <GlassCard padding="lg" glow="rose">
            <h2 className="font-display text-2xl font-semibold text-champagne">
              {GLOBAL_LAB_COPY.scrollSectionTitle}
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">
              {GLOBAL_LAB_COPY.scrollSectionBody}
            </p>
            <div className="mt-6 h-2.5 w-full overflow-hidden rounded-full bg-midnight/60">
              <div
                ref={scrollBarRef}
                className="h-full origin-left rounded-full bg-gradient-to-r from-warm-gold via-rose-gold to-aurora-magenta"
              />
            </div>
            <div className="h-44" />
          </GlassCard>
        </div>
      </div>
    </main>
  );
}
