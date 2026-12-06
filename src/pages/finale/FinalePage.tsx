import { AnimatePresence, motion } from 'framer-motion';
import {
  Compass,
  Download,
  FastForward,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { type SyntheticEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CelebrationFX } from '@/components/fx';
import {
  Button,
  Divider,
  GlassCard,
  Reveal,
  Sparkle,
  useToast,
} from '@/components/ui';
import { SITE_CONFIG } from '@/content/config';
import { FINALE_COPY, type FinaleActId } from '@/content/finale';
import { useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';
import { launchConfettiCannons } from '@/lib/celebration';
import { useProgress } from '@/lib/progress';
import { discoverSecret } from '@/lib/secrets';
import { ConstellationGrandCanvas } from './ConstellationGrandCanvas';
import { downloadKeepsakePoster } from './keepsakePoster';
import { PhotoMosaicHeartCanvas } from './PhotoMosaicHeartCanvas';

const ACT_1_END = 16;
const ACT_2_END = 36;
const ACT_3_END = 50;
const TOTAL_DURATION = 66;

function resolveAct(elapsedSec: number): FinaleActId {
  if (elapsedSec < ACT_1_END) return 'constellations';
  if (elapsedSec < ACT_2_END) return 'mosaic';
  if (elapsedSec < ACT_3_END) return 'fireworks';
  return 'message';
}

/**
 * Finale ("The Last Star", `/finale`): 66s synchronized four-act birthday cinema,
 * typewriter confession, next-year wish keeper, and downloadable PNG star-map poster.
 */
export default function FinalePage() {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const { pushToast } = useToast();

  const savedCakeWish = useProgress((s) => s.cakeWish);
  const nextYearWish = useProgress((s) => s.nextYearWish);
  const setNextYearWish = useProgress((s) => s.setNextYearWish);

  const [elapsedSec, setElapsedSec] = useState(() =>
    reducedMotion ? ACT_3_END : 0,
  );
  const [paused, setPaused] = useState(false);
  const [wishDraft, setWishDraft] = useState(nextYearWish);
  const [downloadingPoster, setDownloadingPoster] = useState(false);

  const fireworksTriggeredRef = useRef(false);
  const finaleSecretTriggeredRef = useRef(false);

  // Director clock synced to 60fps requestAnimationFrame
  useEffect(() => {
    if (paused || reducedMotion) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      setElapsedSec((prev) => {
        const next = Math.min(TOTAL_DURATION, prev + dt);
        return next;
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [paused, reducedMotion]);

  const activeAct = resolveAct(elapsedSec);

  // Sync audio & fireworks cleanly upon entering Act 3 and unlock finale secret in Act 4
  useEffect(() => {
    if (elapsedSec >= ACT_2_END && !fireworksTriggeredRef.current) {
      fireworksTriggeredRef.current = true;
      audioEngine.start();
      audioEngine.playHappyBirthdayMusicBox();
      launchConfettiCannons(reducedMotion);
    }
    if (elapsedSec >= ACT_3_END && !finaleSecretTriggeredRef.current) {
      finaleSecretTriggeredRef.current = true;
      discoverSecret('finale-last-star');
    }
  }, [elapsedSec, reducedMotion]);

  const handleReplay = useCallback(() => {
    fireworksTriggeredRef.current = false;
    setPaused(false);
    setElapsedSec(0);
    audioEngine.start();
    audioEngine.playSfx('chime');
  }, []);

  const handleSkipToEnd = useCallback(() => {
    setPaused(false);
    setElapsedSec(ACT_3_END + 0.5);
    audioEngine.start();
    audioEngine.playSfx('sparkle');
  }, []);

  const handleWishSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = wishDraft.trim();
    if (!trimmed) return;
    setNextYearWish(trimmed);
    audioEngine.playSfx('chime');
    launchConfettiCannons(reducedMotion);
    discoverSecret('finale-last-star');
  };

  const handleDownloadPoster = async () => {
    setDownloadingPoster(true);
    audioEngine.playSfx('sparkle');
    const ok = await downloadKeepsakePoster(nextYearWish || savedCakeWish);
    setDownloadingPoster(false);
    if (ok) {
      pushToast({
        title: FINALE_COPY.closing.keepsakeToastTitle,
        description: FINALE_COPY.closing.keepsakeToastBody,
        tone: 'star',
      });
    }
  };

  const act1Progress = Math.min(1, Math.max(0, elapsedSec / ACT_1_END));
  const act2Progress = Math.min(
    1,
    Math.max(0, (elapsedSec - ACT_1_END) / (ACT_2_END - ACT_1_END)),
  );
  const fullHeadline = `${FINALE_COPY.closing.headlinePrefix} ${SITE_CONFIG.herName}`;
  const typewriterPct = reducedMotion
    ? 1
    : Math.min(1, Math.max(0, (elapsedSec - ACT_3_END) / 3.8));
  const visibleHeadlineChars = Math.max(
    1,
    Math.floor(fullHeadline.length * typewriterPct),
  );
  const typedHeadline = fullHeadline.slice(0, visibleHeadlineChars);
  const messageBodyReady = reducedMotion || elapsedSec >= ACT_3_END + 3.2;

  const progressRatio = Math.min(1, elapsedSec / TOTAL_DURATION);
  const fireworksActive =
    !paused && (activeAct === 'fireworks' || activeAct === 'message');

  return (
    <main
      id="main-content"
      className="min-h-dvh-safe relative mx-auto flex w-full max-w-5xl flex-col justify-between px-4 pt-20 pb-36 sm:px-8 sm:pt-28 sm:pb-28"
    >
      {/* Synced shared fireworks & floating lanterns from CelebrationFX */}
      <CelebrationFX
        active={fireworksActive}
        fireworks
        lanterns
        intensity="finale"
        wishText={nextYearWish || savedCakeWish}
      />

      {/* Top Overline & Act Title */}
      <header className="relative z-10 text-center">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-champagne/20 bg-deep-plum/60 px-4 py-1.5 text-xs tracking-[0.22em] text-warm-gold uppercase backdrop-blur-md">
          <Sparkle size="xs" tone="gold" />
          <span>{FINALE_COPY.eyebrow}</span>
          <Sparkle size="xs" tone="blue" delaySeconds={0.8} />
        </div>

        <h1 className="font-display text-3xl font-semibold text-champagne sm:text-5xl">
          {FINALE_COPY.acts[activeAct].label}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-ink-secondary sm:text-base">
          {FINALE_COPY.acts[activeAct].caption}
        </p>
      </header>

      {/* Main Stage */}
      <section aria-live="polite" className="relative z-10 my-6 flex-1 sm:my-8">
        <AnimatePresence mode="wait">
          {activeAct === 'constellations' ? (
            <motion.div
              key="act-constellations"
              initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7 }}
            >
              <GlassCard padding="sm" glow="gold" className="overflow-hidden">
                <ConstellationGrandCanvas progress={act1Progress} />
              </GlassCard>
            </motion.div>
          ) : null}

          {activeAct === 'mosaic' ? (
            <motion.div
              key="act-mosaic"
              initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7 }}
            >
              <GlassCard padding="sm" glow="rose" className="overflow-hidden text-center">
                <PhotoMosaicHeartCanvas progress={act2Progress} />
                <p className="font-hand pb-2 text-lg text-champagne sm:text-xl">
                  {FINALE_COPY.mosaicFallbackNote}
                </p>
              </GlassCard>
            </motion.div>
          ) : null}

          {activeAct === 'fireworks' ? (
            <motion.div
              key="act-fireworks"
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.75 }}
              className="flex min-h-72 items-center justify-center sm:min-h-96"
            >
              <GlassCard padding="lg" glow="gold" className="max-w-xl text-center">
                <Sparkle size="lg" tone="gold" className="mb-4" />
                <p className="text-celestial-shimmer font-display text-4xl font-semibold italic sm:text-6xl">
                  {SITE_CONFIG.ageTurning}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
                  {SITE_CONFIG.subtitle}
                </p>
              </GlassCard>
            </motion.div>
          ) : null}

          {activeAct === 'message' ? (
            <motion.div
              key="act-message"
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-8"
            >
              {/* Typewriter Script Birthday Finale */}
              <GlassCard glow="gold" padding="lg" className="mx-auto max-w-3xl text-center">
                <h2 className="font-hand text-4xl font-semibold text-warm-gold sm:text-6xl">
                  {typedHeadline}
                  {!messageBodyReady ? (
                    <span className="ml-1 inline-block h-8 w-0.5 animate-pulse bg-warm-gold align-middle" />
                  ) : null}
                </h2>

                {messageBodyReady ? (
                  <Reveal direction="up" className="mt-6 space-y-4">
                    {FINALE_COPY.closing.lines.map((line, i) => (
                      <p
                        key={i}
                        className="mx-auto max-w-2xl text-sm leading-relaxed text-ink-primary sm:text-base"
                      >
                        {line}
                      </p>
                    ))}

                    <Divider className="my-5" />

                    <p className="font-display text-2xl font-semibold text-sky-300 italic sm:text-3xl">
                      {FINALE_COPY.closing.languagePhrase}
                    </p>
                    <p className="font-hand text-xl text-rose-gold">
                      {FINALE_COPY.closing.signature}
                    </p>
                  </Reveal>
                ) : null}
              </GlassCard>

              {/* Make a Wish + Downloadable PNG Keepsake */}
              {messageBodyReady ? (
                <div className="mx-auto grid max-w-3xl gap-5 md:grid-cols-2">
                  <GlassCard padding="md" className="flex flex-col justify-between">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-champagne">
                        {FINALE_COPY.closing.wishHeading}
                      </h3>
                      <form onSubmit={handleWishSubmit} className="mt-3 space-y-3">
                        <label htmlFor="next-year-wish-input" className="sr-only">
                          {FINALE_COPY.closing.wishHeading}
                        </label>
                        <input
                          id="next-year-wish-input"
                          type="text"
                          maxLength={180}
                          value={wishDraft}
                          onChange={(e) => setWishDraft(e.target.value)}
                          placeholder={FINALE_COPY.closing.wishPlaceholder}
                          className="min-h-11 w-full rounded-2xl border border-champagne/25 bg-midnight/75 px-4 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-warm-gold focus:outline-none"
                        />
                        <Button
                          type="submit"
                          variant="glow"
                          size="sm"
                          disabled={!wishDraft.trim()}
                          leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                          className="w-full"
                        >
                          {FINALE_COPY.closing.wishSaveButton}
                        </Button>
                      </form>
                    </div>

                    {nextYearWish ? (
                      <p className="mt-3 text-xs leading-relaxed text-warm-gold">
                        {FINALE_COPY.closing.wishSavedNotePrefix} “{nextYearWish}”
                      </p>
                    ) : null}
                  </GlassCard>

                  <GlassCard
                    padding="md"
                    glow="gold"
                    className="flex flex-col justify-between text-center md:text-left"
                  >
                    <div>
                      <h3 className="font-display text-xl font-semibold text-champagne">
                        {FINALE_COPY.poster.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                        {FINALE_COPY.closing.keepsakeSublabel}
                      </p>
                    </div>

                    <div className="mt-4 space-y-2.5">
                      <Button
                        variant="glow"
                        size="md"
                        disabled={downloadingPoster}
                        leftIcon={<Download className="h-4 w-4" />}
                        onClick={() => void handleDownloadPoster()}
                        className="w-full"
                      >
                        {FINALE_COPY.closing.keepsakeButton}
                      </Button>

                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="glass"
                          size="sm"
                          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                          onClick={handleReplay}
                          className="flex-1"
                        >
                          {FINALE_COPY.controls.replayLabel}
                        </Button>
                        <Button
                          variant="glass"
                          size="sm"
                          leftIcon={<Compass className="h-3.5 w-3.5" />}
                          onClick={() => {
                            audioEngine.playSfx('whoosh');
                            void navigate('/home');
                          }}
                          className="flex-1"
                        >
                          {FINALE_COPY.controls.backToStarsLabel}
                        </Button>
                      </div>
                    </div>
                  </GlassCard>
                </div>
              ) : null}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </section>

      {/* Cinema Playback Controls Bar */}
      <footer className="relative z-20 mx-auto w-full max-w-md">
        <div className="rounded-full border border-champagne/20 bg-deep-plum/80 px-4 py-2.5 shadow-glass backdrop-blur-xl">
          <div className="mb-2 h-1 w-full overflow-hidden rounded-full bg-champagne/15">
            <div
              className="h-full rounded-full bg-linear-to-r from-sky-300 via-warm-gold to-aurora-magenta transition-[width] duration-200"
              style={{ width: `${Math.round(progressRatio * 100)}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <Button
              size="sm"
              variant="ghost"
              leftIcon={
                paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />
              }
              onClick={() => {
                audioEngine.playSfx('pop');
                setPaused((p) => !p);
              }}
            >
              {paused ? FINALE_COPY.controls.playLabel : FINALE_COPY.controls.pauseLabel}
            </Button>

            <Button
              size="sm"
              variant="ghost"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={handleReplay}
            >
              {FINALE_COPY.controls.replayLabel}
            </Button>

            {activeAct !== 'message' ? (
              <Button
                size="sm"
                variant="glass"
                rightIcon={<FastForward className="h-3.5 w-3.5" />}
                onClick={handleSkipToEnd}
              >
                {FINALE_COPY.controls.skipLabel}
              </Button>
            ) : (
              <Button
                size="sm"
                variant="glass"
                leftIcon={<Compass className="h-3.5 w-3.5" />}
                onClick={() => {
                  audioEngine.playSfx('whoosh');
                  void navigate('/home');
                }}
              >
                {FINALE_COPY.controls.backToStarsLabel}
              </Button>
            )}
          </div>
        </div>
      </footer>
    </main>
  );
}
