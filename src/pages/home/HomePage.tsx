import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Compass, Lightbulb, Lock, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  type ChapterDefinition,
  getChapterById,
  getNext,
} from '@/app/chapters';
import {
  Button,
  Divider,
  GlassCard,
  Reveal,
  Sparkle,
  SplitText,
  useToast,
} from '@/components/ui';
import { SITE_CONFIG } from '@/content/config';
import { HOME_COPY } from '@/content/home';
import { useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';
import { useProgress } from '@/lib/progress';
import { discoverSecret } from '@/lib/secrets';
import { ChapterConstellations } from './ChapterConstellations';
import { HeroMoonLocket } from './HeroMoonLocket';
import { TimeTogetherCounter } from './TimeTogetherCounter';

/**
 * Universe hub (`/home`): glowing hero portrait, live time-together counter, guided tour, and constellations.
 */
export default function HomePage() {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const { pushToast } = useToast();
  const foundSecrets = useProgress((s) => s.foundSecrets);
  const secretUnlocked = useProgress((s) => s.secretUnlocked);
  const unlockSecretRoom = useProgress((s) => s.unlockSecretRoom);

  const [usStarTaps, setUsStarTaps] = useState(0);
  const [usSecretOpen, setUsSecretOpen] = useState(() =>
    foundSecrets.includes('home-us-star'),
  );
  const [hintBulbVisible, setHintBulbVisible] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  const [flyingChapter, setFlyingChapter] = useState<ChapterDefinition | null>(
    null,
  );

  // Subtle hint bulb arrives after lingering on Home for 2 minutes if secret isn't open yet
  useEffect(() => {
    if (secretUnlocked) return;
    const timer = window.setTimeout(() => {
      setHintBulbVisible(true);
    }, 120_000);
    return () => {
      window.clearTimeout(timer);
    };
  }, [secretUnlocked]);

  const flyToChapter = useCallback(
    (chapter: ChapterDefinition) => {
      if (reducedMotion) {
        void navigate(chapter.route);
        return;
      }
      setFlyingChapter(chapter);
      audioEngine.playSfx('whoosh');
      window.setTimeout(() => {
        void navigate(chapter.route);
      }, 620);
    },
    [navigate, reducedMotion],
  );

  const handleBeginTour = () => {
    const nextChapter = getNext('home');
    if (nextChapter) {
      flyToChapter(nextChapter);
      return;
    }
    audioEngine.playSfx('pop');
    pushToast({
      title: HOME_COPY.tour.noNextToastTitle,
      description: HOME_COPY.tour.noNextToastBody,
      tone: 'info',
    });
  };

  const handleUsStarTap = () => {
    audioEngine.start();
    const nextTaps = usStarTaps + 1;
    setUsStarTaps(nextTaps);
    audioEngine.playSfx(nextTaps >= 7 ? 'sparkle' : 'pop');

    if (nextTaps >= 7) {
      discoverSecret('home-us-star');
      unlockSecretRoom('tapping the "us" star 7 times');
      discoverSecret('secret-door-found');
      setUsSecretOpen(true);
      if (!reducedMotion) {
        void confetti({
          particleCount: 44,
          spread: 70,
          origin: { y: 0.25 },
          colors: ['#7DD3FC', '#F2C879', '#F6E3C5', '#E8A0A8'],
          disableForReducedMotion: true,
        });
      }
    }
  };

  const secretRoute = getChapterById('secret')?.route ?? '/secret';

  return (
    <main
      id="main-content"
      className="min-h-dvh-safe relative mx-auto w-full max-w-6xl px-4 pt-20 pb-32 sm:px-8 sm:pt-28 sm:pb-24"
    >
      {/* Hero & Headline */}
      <header className="flex flex-col items-center text-center">
        <Reveal direction="down">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-champagne/20 bg-deep-plum/60 px-4 py-1.5 text-xs tracking-[0.22em] text-warm-gold uppercase backdrop-blur-md">
            <Sparkle size="xs" tone="gold" />
            <span>{HOME_COPY.eyebrow}</span>
            <Sparkle size="xs" tone="blush" delaySeconds={0.8} />
          </div>
        </Reveal>

        <div className="relative inline-flex flex-wrap items-center justify-center gap-x-3">
          <SplitText
            as="h1"
            text={`${HOME_COPY.headlinePrefix} ${SITE_CONFIG.herName}`}
            by="char"
            shimmer
            trigger="mount"
            className="font-display text-5xl leading-[1.06] font-semibold tracking-tight sm:text-7xl lg:text-8xl"
          />

          {/* Interactive "us" easter-egg star (7 taps) */}
          <button
            type="button"
            onClick={handleUsStarTap}
            aria-label={HOME_COPY.usStarAriaLabel}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-115 active:scale-90 focus-visible:outline-2 focus-visible:outline-warm-gold"
          >
            <Sparkle
              size="lg"
              tone={usSecretOpen ? 'blue' : 'gold'}
            />
          </button>
        </div>

        <Reveal delay={0.18}>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
            {HOME_COPY.subline}
          </p>
        </Reveal>

        {/* Secret Banner after 7 taps on the "us" star */}
        <AnimatePresence>
          {usSecretOpen ? (
            <motion.div
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.45 }}
              className="mt-5 w-full max-w-lg"
            >
              <GlassCard glow="rose" padding="sm" className="text-center">
                <p className="font-display text-lg text-champagne italic">
                  {HOME_COPY.usStarSecret.unlockedMessage}
                </p>
                <p className="mt-1 text-xs text-sky-300">
                  {HOME_COPY.usStarSecret.secretHint}
                </p>
                {getChapterById('secret') ? (
                  <div className="mt-3">
                    <Button
                      size="sm"
                      variant="glass"
                      leftIcon={<Lock className="h-3.5 w-3.5" />}
                      onClick={() => {
                        void navigate(secretRoute);
                      }}
                    >
                      {HOME_COPY.usStarSecret.openSecretCta}
                    </Button>
                  </div>
                ) : null}
              </GlassCard>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Glowing Moon / Locket Hero Portrait */}
        <Reveal delay={0.26} className="mt-10 sm:mt-12">
          <HeroMoonLocket />
        </Reveal>

        {/* Guided Tour CTA */}
        <Reveal delay={0.34} className="mt-8">
          <Button
            variant="glow"
            size="lg"
            leftIcon={<Compass className="h-4 w-4" />}
            rightIcon={<ArrowRight className="h-4 w-4" />}
            onClick={handleBeginTour}
          >
            {HOME_COPY.tour.ctaLabel}
          </Button>
        </Reveal>
      </header>

      <Divider className="my-10 sm:my-12" />

      {/* Live Time Together Counter */}
      <Reveal className="mb-12 sm:mb-16">
        <TimeTogetherCounter />
      </Reveal>

      {/* Interactive Chapter Constellations */}
      <Reveal>
        <ChapterConstellations onNavigateChapter={flyToChapter} />
      </Reveal>

      {/* Camera-fly transition overlay when traveling from a constellation */}
      <AnimatePresence>
        {flyingChapter ? (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1.45 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-radial from-warm-gold/25 via-deep-plum/90 to-midnight backdrop-blur-xl"
          >
            <div className="flex flex-col items-center gap-2 text-center">
              <Sparkle size="lg" tone="gold" />
              <p className="font-display text-3xl font-semibold text-champagne italic sm:text-5xl">
                {flyingChapter.title}
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Subtle Hint Bulb after 2 minutes on Home */}
      <AnimatePresence>
        {hintBulbVisible && !secretUnlocked ? (
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            className="fixed right-4 bottom-24 z-30 flex flex-col items-end gap-2 md:right-6 md:bottom-6"
          >
            {hintOpen ? (
              <GlassCard
                glow="gold"
                padding="sm"
                className="max-w-72 border-warm-gold/40 bg-deep-plum/90 text-left backdrop-blur-xl"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-wider text-warm-gold uppercase">
                    {HOME_COPY.timedHintBulb.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => setHintOpen(false)}
                    aria-label={HOME_COPY.timedHintBulb.ariaLabel}
                    className="rounded-full p-1 text-ink-muted hover:text-champagne"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-xs leading-relaxed text-ink-secondary">
                  {HOME_COPY.timedHintBulb.body}
                </p>
              </GlassCard>
            ) : null}

            <button
              type="button"
              aria-label={HOME_COPY.timedHintBulb.ariaLabel}
              onClick={() => {
                audioEngine.playSfx('pop');
                setHintOpen((prev) => !prev);
              }}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-warm-gold/45 bg-deep-plum/85 text-warm-gold shadow-glow-gold backdrop-blur-md transition-transform hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-warm-gold"
            >
              <Lightbulb className="h-5 w-5" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </main>
  );
}
