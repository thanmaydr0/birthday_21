import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Compass, Flame, Mic, Music, RotateCcw, Wind } from 'lucide-react';
import {
  lazy,
  type PointerEvent,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { getNext } from '@/app/chapters';
import { CelebrationFX } from '@/components/fx';
import {
  Button,
  Divider,
  GlassCard,
  Reveal,
  Sparkle,
  SplitText,
  useToast,
} from '@/components/ui';
import { CAKE_COPY } from '@/content/cake';
import { SITE_CONFIG } from '@/content/config';
import { useReducedMotion } from '@/hooks';
import { useQuality } from '@/hooks/useQuality';
import { audioEngine } from '@/lib/audio';
import { launchConfettiCannons } from '@/lib/celebration';
import { useProgress } from '@/lib/progress';
import { discoverSecret } from '@/lib/secrets';
import { CakeFallback2D } from './CakeFallback2D';
import { CakeKnifeCut } from './CakeKnifeCut';
import { TwentyOneWishesDeck } from './TwentyOneWishesDeck';

const CakeScene3D = lazy(() => import('./CakeScene3D'));

const TOTAL_CANDLES = SITE_CONFIG.ageTurning;

/**
 * Interactive Birthday Cake & Wish (`/cake`): wish prompt, mic/swipe/tap blow-out, fireworks/lanterns, slice cut, and 21 wishes.
 */
export default function CakePage() {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const { webglSupported, tier } = useQuality();
  const { pushToast } = useToast();

  const savedWish = useProgress((s) => s.cakeWish);
  const setSavedWish = useProgress((s) => s.setCakeWish);
  const candlesBlown = useProgress((s) => s.candlesBlown);
  const setCandlesBlown = useProgress((s) => s.setCandlesBlown);
  const cakeCut = useProgress((s) => s.cakeCut);
  const setCakeCut = useProgress((s) => s.setCakeCut);

  const [wishReady, setWishReady] = useState(() => candlesBlown);
  const [wishDraft, setWishDraft] = useState(savedWish);
  const [litCount, setLitCount] = useState(() => (candlesBlown ? 0 : TOTAL_CANDLES));
  const [celebrating, setCelebrating] = useState(() => candlesBlown);
  const [micListening, setMicListening] = useState(false);

  const micCleanupRef = useRef<(() => void) | null>(null);
  const lastSwipeExtinguishRef = useRef(0);
  const swipingRef = useRef(false);

  const stopMic = useCallback(() => {
    micCleanupRef.current?.();
    micCleanupRef.current = null;
    setMicListening(false);
  }, []);

  useEffect(() => {
    return () => {
      stopMic();
    };
  }, [stopMic]);

  const handleAllBlown = useCallback(() => {
    stopMic();
    setCandlesBlown(true);
    setCelebrating(true);
    launchConfettiCannons(reducedMotion);
    audioEngine.start();
    audioEngine.playHappyBirthdayMusicBox();
    discoverSecret('cake-wish-made');
  }, [reducedMotion, setCandlesBlown, stopMic]);

  const extinguishCandles = useCallback(
    (amount: number) => {
      audioEngine.start();
      audioEngine.playSfx('puff');
      setLitCount((prev) => {
        if (prev <= 0) return 0;
        const next = Math.max(0, prev - amount);
        if (next === 0) {
          window.setTimeout(handleAllBlown, 150);
        }
        return next;
      });
    },
    [handleAllBlown],
  );

  const startMicrophoneListening = async () => {
    const mediaDevices =
      typeof navigator !== 'undefined'
        ? (navigator as Navigator & { mediaDevices?: MediaDevices }).mediaDevices
        : undefined;
    if (!mediaDevices || typeof mediaDevices.getUserMedia !== 'function') {
      pushToast({
        title: CAKE_COPY.blowStep.micUnavailableToast,
        tone: 'info',
      });
      return;
    }

    try {
      const stream = await mediaDevices.getUserMedia({
        audio: true,
        video: false,
      });

      const win = window as Window & {
        AudioContext?: typeof AudioContext;
        webkitAudioContext?: typeof AudioContext;
      };
      const AudioCtx = win.AudioContext ?? win.webkitAudioContext;
      if (!AudioCtx) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const buffer = new Uint8Array(analyser.frequencyBinCount);
      let rafId = 0;
      let lastBlowAt = 0;

      setMicListening(true);

      const sample = (now: number) => {
        analyser.getByteTimeDomainData(buffer);
        let sumSq = 0;
        for (let i = 0; i < buffer.length; i++) {
          const centered = ((buffer[i] ?? 128) - 128) / 128;
          sumSq += centered * centered;
        }
        const rms = Math.sqrt(sumSq / buffer.length);

        if (rms > 0.085 && now - lastBlowAt > 120) {
          lastBlowAt = now;
          extinguishCandles(1);
        }

        rafId = window.requestAnimationFrame(sample);
      };

      rafId = window.requestAnimationFrame(sample);

      micCleanupRef.current = () => {
        window.cancelAnimationFrame(rafId);
        source.disconnect();
        stream.getTracks().forEach((t) => t.stop());
        void ctx.close().catch(() => {});
      };
    } catch {
      pushToast({
        title: CAKE_COPY.blowStep.micUnavailableToast,
        tone: 'info',
      });
    }
  };

  const handleStageSwipeMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!wishReady || litCount <= 0) return;
    if (!swipingRef.current && e.pointerType === 'mouse') return;
    const now = performance.now();
    if (now - lastSwipeExtinguishRef.current > 110) {
      lastSwipeExtinguishRef.current = now;
      extinguishCandles(1);
    }
  };

  const use3D =
    SITE_CONFIG.features.enable3DScenes && webglSupported && tier !== 'low';
  const nextChapter = getNext('cake');
  const nextLabel = nextChapter
    ? `${CAKE_COPY.nextChapterCtaPrefix} ${nextChapter.title}`
    : CAKE_COPY.fallbackHomeCta;

  return (
    <main
      id="main-content"
      className="min-h-dvh-safe relative mx-auto w-full max-w-5xl px-4 pt-20 pb-32 sm:px-8 sm:pt-28 sm:pb-24"
    >
      <CelebrationFX
        active={celebrating}
        wishText={savedWish || wishDraft}
      />

      <header className="relative z-10 text-center">
        <Reveal direction="down">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-champagne/20 bg-deep-plum/60 px-4 py-1.5 text-xs tracking-[0.22em] text-warm-gold uppercase backdrop-blur-md">
            <Sparkle size="xs" tone="gold" />
            <span>{CAKE_COPY.eyebrow}</span>
            <Sparkle size="xs" tone="blush" delaySeconds={0.8} />
          </div>
        </Reveal>

        <SplitText
          as="h1"
          text={litCount === 0 ? CAKE_COPY.celebration.title : CAKE_COPY.title}
          by="word"
          shimmer
          trigger="mount"
          className="font-display text-4xl font-semibold sm:text-6xl"
        />

        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
          {litCount === 0 ? CAKE_COPY.celebration.subtitle : CAKE_COPY.subtitle}
        </p>
      </header>

      <Divider className="my-7" />

      {/* Quiet "Make a wish" Step before facing the candles */}
      <AnimatePresence mode="wait">
        {!wishReady ? (
          <motion.div
            key="wish-stage"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.45 }}
            className="relative z-10 mx-auto max-w-lg text-center"
          >
            <GlassCard glow="gold" padding="lg">
              <Sparkle size="md" tone="gold" className="mb-4" />
              <p className="font-display text-2xl font-medium text-champagne italic sm:text-3xl">
                {CAKE_COPY.wishStep.prompt}
              </p>

              <label className="mt-6 block text-left">
                <span className="text-xs text-ink-secondary">
                  {CAKE_COPY.wishStep.inputLabel}
                </span>
                <input
                  type="text"
                  maxLength={90}
                  value={wishDraft}
                  onChange={(e) => setWishDraft(e.target.value)}
                  placeholder={CAKE_COPY.wishStep.inputPlaceholder}
                  className="mt-2 w-full rounded-2xl border border-champagne/20 bg-midnight/70 px-4 py-3 text-sm text-champagne placeholder:text-ink-muted focus:border-warm-gold focus:outline-none"
                />
              </label>

              <div className="mt-6">
                <Button
                  variant="glow"
                  size="lg"
                  leftIcon={<Flame className="h-4 w-4" />}
                  onClick={() => {
                    audioEngine.start();
                    audioEngine.playSfx('chime');
                    setSavedWish(wishDraft.trim());
                    setWishReady(true);
                  }}
                >
                  {CAKE_COPY.wishStep.continueCta}
                </Button>
              </div>
            </GlassCard>
          </motion.div>
        ) : (
          <motion.div
            key="cake-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative z-10 space-y-10"
          >
            {/* Interactive Cake Viewport */}
            <div
              onPointerDown={() => {
                swipingRef.current = true;
              }}
              onPointerMove={handleStageSwipeMove}
              onPointerUp={() => {
                swipingRef.current = false;
              }}
              onPointerLeave={() => {
                swipingRef.current = false;
              }}
              className="relative mx-auto w-full max-w-3xl overflow-hidden rounded-panel border border-champagne/20 bg-midnight/55 shadow-glass backdrop-blur-md"
            >
              <div className="h-[320px] w-full sm:h-[380px]">
                {use3D ? (
                  <Suspense fallback={<CakeFallback2D litCount={litCount} cakeCut={cakeCut} />}>
                    <CakeScene3D litCount={litCount} cakeCut={cakeCut} />
                  </Suspense>
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <CakeFallback2D litCount={litCount} cakeCut={cakeCut} />
                  </div>
                )}
              </div>

              {/* Controls Footer inside Cake Frame */}
              <div className="border-t border-champagne/15 bg-deep-plum/60 px-4 py-4 text-center backdrop-blur-xl">
                {litCount > 0 ? (
                  <div className="space-y-3">
                    <p className="font-mono text-xs tracking-wider text-warm-gold uppercase">
                      {litCount} {CAKE_COPY.blowStep.candlesRemainingLabel}
                    </p>

                    <div className="flex flex-wrap justify-center gap-2.5">
                      <Button
                        variant="glow"
                        leftIcon={<Wind className="h-4 w-4" />}
                        onClick={() => extinguishCandles(4)}
                      >
                        {CAKE_COPY.blowStep.tapToBlowCta}
                      </Button>

                      <Button
                        variant={micListening ? 'glow' : 'glass'}
                        leftIcon={<Mic className="h-4 w-4" />}
                        onClick={() => {
                          if (micListening) stopMic();
                          else void startMicrophoneListening();
                        }}
                      >
                        {micListening
                          ? CAKE_COPY.blowStep.micListeningLabel
                          : CAKE_COPY.blowStep.useMicCta}
                      </Button>
                    </div>

                    <p className="text-[11px] text-ink-muted">
                      {CAKE_COPY.blowStep.swipeHint}
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {savedWish ? (
                      <p className="font-hand text-xl text-champagne">
                        {CAKE_COPY.wishStep.savedWishPrefix} “{savedWish}”
                      </p>
                    ) : null}

                    <Button
                      size="sm"
                      variant="glass"
                      leftIcon={<Music className="h-3.5 w-3.5" />}
                      onClick={() => audioEngine.playHappyBirthdayMusicBox()}
                    >
                      {CAKE_COPY.celebration.replayMusicCta}
                    </Button>

                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                      onClick={() => {
                        setLitCount(TOTAL_CANDLES);
                        setCandlesBlown(false);
                        setCelebrating(false);
                      }}
                    >
                      {CAKE_COPY.celebration.relightCta}
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Post-Blowout Acts: Slice Cake + 21 Wishes */}
            {litCount === 0 ? (
              <div className="space-y-12">
                <CakeKnifeCut
                  cakeCut={cakeCut}
                  onCutComplete={() => setCakeCut(true)}
                />

                <Divider />

                <TwentyOneWishesDeck />
              </div>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 mt-14 flex justify-center">
        <Button
          variant="glow"
          size="lg"
          leftIcon={<Compass className="h-4 w-4" />}
          rightIcon={<ArrowRight className="h-4 w-4" />}
          onClick={() => {
            audioEngine.playSfx('chime');
            void navigate(nextChapter?.route ?? '/home');
          }}
        >
          {nextLabel}
        </Button>
      </div>
    </main>
  );
}
