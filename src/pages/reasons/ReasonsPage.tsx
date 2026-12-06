import confetti from 'canvas-confetti';
import { ArrowRight, Compass, RefreshCw, Smartphone, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getNext } from '@/app/chapters';
import {
  Button,
  Divider,
  ProgressRing,
  Reveal,
  Sparkle,
  SplitText,
} from '@/components/ui';
import { REASONS_COPY, REASONS_LIST, type ReasonEntry } from '@/content/reasons';
import { useMediaQuery, useReducedMotion } from '@/hooks';
import { useQuality } from '@/hooks/useQuality';
import { audioEngine } from '@/lib/audio';
import { useProgress } from '@/lib/progress';
import { discoverSecret } from '@/lib/secrets';
import { FinalReasonOverlay } from './FinalReasonOverlay';
import { ReasonNoteCard } from './ReasonNoteCard';
import { ReasonsJarCanvas } from './ReasonsJarCanvas';
import { ReasonsSwipeStack } from './ReasonsSwipeStack';

type PermissionCapableMotion = typeof DeviceMotionEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

/**
 * Reasons I Love You (`/reasons`): interactive physics jar or card stack with handwriting typewriter notes.
 */
export default function ReasonsPage() {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const isVeryNarrow = useMediaQuery('(max-width: 355px)', false);
  const { tier } = useQuality();

  const foundReasonIds = useProgress((s) => s.foundReasonIds);
  const markReasonFound = useProgress((s) => s.markReasonFound);

  const preferStackDefault = tier === 'low' || reducedMotion || isVeryNarrow;
  const [viewPreference, setViewPreference] = useState<'jar' | 'stack' | null>(null);
  const activeView = viewPreference ?? (preferStackDefault ? 'stack' : 'jar');

  const [selectedReason, setSelectedReason] = useState<ReasonEntry | null>(() => {
    const lastId = foundReasonIds[foundReasonIds.length - 1];
    return REASONS_LIST.find((r) => r.id === lastId) ?? null;
  });
  const [floatingId, setFloatingId] = useState<string | null>(null);
  const [shakeNonce, setShakeNonce] = useState(0);
  const [finalModalOpen, setFinalModalOpen] = useState(false);

  const [motionState, setMotionState] = useState<'idle' | 'enabled' | 'unsupported'>(() => {
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
      return 'unsupported';
    }
    const ctor = window.DeviceMotionEvent as PermissionCapableMotion;
    return typeof ctor.requestPermission === 'function' ? 'idle' : 'enabled';
  });

  const roundSeenRef = useRef<Set<string>>(new Set());
  const lastShakeAtRef = useRef(0);
  const floatTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (floatTimerRef.current !== null) window.clearTimeout(floatTimerRef.current);
    };
  }, []);

  const revealReason = useCallback(
    (reason: ReasonEntry) => {
      audioEngine.start();
      audioEngine.playSfx('chime');
      setFloatingId(reason.id);

      if (floatTimerRef.current !== null) window.clearTimeout(floatTimerRef.current);
      floatTimerRef.current = window.setTimeout(() => {
        setFloatingId(null);
      }, 650);

      setSelectedReason(reason);
      roundSeenRef.current.add(reason.id);

      const wasNew = markReasonFound(reason.id);
      const updatedCount = wasNew
        ? foundReasonIds.length + 1
        : foundReasonIds.length;

      if (wasNew && updatedCount >= REASONS_LIST.length) {
        discoverSecret('reasons-all-found');
        if (!reducedMotion) {
          void confetti({
            particleCount: 70,
            spread: 95,
            origin: { y: 0.45 },
            colors: ['#F2C879', '#FF5FA2', '#7DD3FC', '#F6E3C5', '#E8A0A8'],
            disableForReducedMotion: true,
          });
        }
        window.setTimeout(() => {
          setFinalModalOpen(true);
        }, 900);
      }
    },
    [foundReasonIds.length, markReasonFound, reducedMotion],
  );

  const rollRandomReason = useCallback(() => {
    // Strictly pull from unseen reasons until all 30 are found
    const unseen = REASONS_LIST.filter((r) => !foundReasonIds.includes(r.id));
    if (unseen.length > 0) {
      const pick = unseen[Math.floor(Math.random() * unseen.length)];
      if (pick) revealReason(pick);
      return;
    }

    // Once all 30 are found, cycle without repeating within the current round
    let pool = REASONS_LIST.filter(
      (r) => !roundSeenRef.current.has(r.id) && r.id !== selectedReason?.id,
    );
    if (pool.length === 0) {
      roundSeenRef.current.clear();
      pool = REASONS_LIST.filter((r) => r.id !== selectedReason?.id);
    }
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? REASONS_LIST[0];
    if (pick) revealReason(pick);
  }, [foundReasonIds, revealReason, selectedReason?.id]);

  // Phone shake listener (DeviceMotion)
  useEffect(() => {
    if (motionState !== 'enabled' || typeof window === 'undefined') return;

    const handleMotion = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc) return;
      const mag = Math.hypot(acc.x ?? 0, acc.y ?? 0, acc.z ?? 0);
      const now = performance.now();
      if (mag > 22 && now - lastShakeAtRef.current > 1150) {
        lastShakeAtRef.current = now;
        setShakeNonce((n) => n + 1);
        rollRandomReason();
      }
    };

    window.addEventListener('devicemotion', handleMotion, { passive: true });
    return () => {
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, [motionState, rollRandomReason]);

  const requestShakePermission = async () => {
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
      setMotionState('unsupported');
      return;
    }
    const ctor = window.DeviceMotionEvent as PermissionCapableMotion;
    if (typeof ctor.requestPermission !== 'function') {
      setMotionState('enabled');
      return;
    }
    try {
      const res = await ctor.requestPermission();
      setMotionState(res === 'granted' ? 'enabled' : 'unsupported');
    } catch {
      setMotionState('unsupported');
    }
  };

  const foundCount = Math.min(REASONS_LIST.length, foundReasonIds.length);
  const allFound = foundCount >= REASONS_LIST.length;
  const progressPct = Math.round((foundCount / REASONS_LIST.length) * 100);
  const selectedIndex = selectedReason
    ? REASONS_LIST.findIndex((r) => r.id === selectedReason.id)
    : 0;

  const nextChapter = getNext('reasons');
  const nextLabel = nextChapter
    ? `${REASONS_COPY.nextChapterCtaPrefix} ${nextChapter.title}`
    : REASONS_COPY.fallbackHomeCta;

  return (
    <main
      id="main-content"
      className="min-h-dvh-safe mx-auto w-full max-w-5xl px-4 pt-20 pb-32 sm:px-8 sm:pt-28 sm:pb-24"
    >
      {/* Header */}
      <header className="text-center">
        <Reveal direction="down">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-champagne/20 bg-deep-plum/60 px-4 py-1.5 text-xs tracking-[0.22em] text-warm-gold uppercase backdrop-blur-md">
            <Sparkle size="xs" tone="gold" />
            <span>{REASONS_COPY.eyebrow}</span>
            <Sparkle size="xs" tone="blush" delaySeconds={0.8} />
          </div>
        </Reveal>

        <SplitText
          as="h1"
          text={REASONS_COPY.title}
          by="word"
          shimmer
          trigger="mount"
          className="font-display text-4xl font-semibold sm:text-6xl"
        />

        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
          {REASONS_COPY.subtitle}
        </p>

        {/* Progress Counter & Mode Switch */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex items-center gap-3 rounded-full border border-champagne/20 bg-deep-plum/60 px-4 py-1.5 backdrop-blur-md">
            <ProgressRing
              value={progressPct}
              size={30}
              strokeWidth={3}
              showValue={false}
              label={`${foundCount} ${REASONS_COPY.counterTemplate.of} ${REASONS_LIST.length}`}
            />
            <span className="text-xs font-medium text-champagne">
              {foundCount} {REASONS_COPY.counterTemplate.of} {REASONS_LIST.length}{' '}
              {REASONS_COPY.counterTemplate.found}
            </span>
          </div>

          <Button
            size="sm"
            variant="glass"
            onClick={() =>
              setViewPreference(activeView === 'jar' ? 'stack' : 'jar')
            }
          >
            {activeView === 'jar'
              ? REASONS_COPY.controls.stackModeLabel
              : REASONS_COPY.controls.jarModeLabel}
          </Button>

          {motionState === 'idle' ? (
            <Button
              size="sm"
              variant="glass"
              leftIcon={<Smartphone className="h-3.5 w-3.5" />}
              onClick={() => {
                void requestShakePermission();
              }}
            >
              {REASONS_COPY.controls.enableShake}
            </Button>
          ) : null}
        </div>
      </header>

      <Divider className="my-8" />

      {/* Main Jar / Stack + Typewriter Note Stage */}
      <div className="grid items-center gap-8 md:grid-cols-[0.95fr_1.05fr]">
        <div className="flex flex-col items-center gap-5">
          {activeView === 'jar' ? (
            <ReasonsJarCanvas
              reasons={REASONS_LIST}
              foundIds={foundReasonIds}
              activeFloatingId={floatingId}
              shakeNonce={shakeNonce}
              onPullReason={revealReason}
            />
          ) : (
            <ReasonsSwipeStack
              currentReason={selectedReason}
              totalFound={foundCount}
              totalCount={REASONS_LIST.length}
              onPullNext={rollRandomReason}
            />
          )}

          <div className="flex flex-wrap justify-center gap-3">
            <Button
              variant="glow"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={() => {
                setShakeNonce((n) => n + 1);
                rollRandomReason();
              }}
            >
              {selectedReason
                ? REASONS_COPY.controls.rollAgain
                : REASONS_COPY.controls.rollRandom}
            </Button>

            {allFound ? (
              <Button
                variant="glass"
                leftIcon={<Sparkles className="h-4 w-4 text-warm-gold" />}
                onClick={() => {
                  audioEngine.playSfx('sparkle');
                  setFinalModalOpen(true);
                }}
              >
                {REASONS_COPY.controls.openFinalCta}
              </Button>
            ) : null}
          </div>
        </div>

        <ReasonNoteCard
          reason={selectedReason}
          reasonIndex={Math.max(0, selectedIndex)}
          totalCount={REASONS_LIST.length}
        />
      </div>

      {/* Next Chapter CTA */}
      <div className="mt-14 flex justify-center">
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

      <FinalReasonOverlay
        open={finalModalOpen}
        onClose={() => setFinalModalOpen(false)}
      />
    </main>
  );
}
