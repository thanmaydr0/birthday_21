import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'framer-motion';
import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Sparkle } from '@/components/ui';
import { GATE_COPY } from '@/content/gate';
import { useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';
import { cn } from '@/lib/cn';

export interface WaxSealEnvelopeProps {
  onOpened: () => void;
}

type SealStage = 'sealed' | 'cracking' | 'opening';

const HOLD_DURATION_MS = 900;
const RING_RADIUS = 44;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function vibrateSafely(pattern: number | number[]): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore vibration blocks
    }
  }
}

/**
 * Floating sealed envelope with press-and-hold wax seal, progress ring, crack FX, and sliding card.
 */
export function WaxSealEnvelope({ onOpened }: WaxSealEnvelopeProps) {
  const reducedMotion = useReducedMotion();
  const [stage, setStage] = useState<SealStage>('sealed');
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);

  const rafRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const completedRef = useRef(false);
  const keyHoldingRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const triggerBreakSequence = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setHolding(false);
    setProgress(1);
    setStage('cracking');

    vibrateSafely([24, 36, 42]);
    audioEngine.start();
    audioEngine.playSfx('paper');

    if (!reducedMotion) {
      void confetti({
        particleCount: 38,
        spread: 72,
        startVelocity: 26,
        origin: { y: 0.52 },
        colors: ['#F2C879', '#F6E3C5', '#E8A0A8', '#FF5FA2', '#B9A6FF'],
        disableForReducedMotion: true,
      });
    }

    const openDelay = reducedMotion ? 120 : 560;
    const finishDelay = reducedMotion ? 450 : 1850;

    const t1 = window.setTimeout(() => {
      setStage('opening');
      audioEngine.playSfx('sparkle');
    }, openDelay);

    const t2 = window.setTimeout(() => {
      onOpened();
    }, finishDelay);

    timersRef.current.push(t1, t2);
  }, [onOpened, reducedMotion]);

  const beginHold = useCallback(() => {
    if (completedRef.current || stage !== 'sealed') return;
    audioEngine.start();
    vibrateSafely(12);
    setHolding(true);
    startTimeRef.current = performance.now();

    if (reducedMotion) {
      triggerBreakSequence();
      return;
    }

    const step = (now: number) => {
      if (completedRef.current) return;
      const elapsed = now - startTimeRef.current;
      const next = Math.min(1, elapsed / HOLD_DURATION_MS);
      setProgress(next);
      if (next >= 1) {
        triggerBreakSequence();
        return;
      }
      rafRef.current = window.requestAnimationFrame(step);
    };

    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(step);
  }, [reducedMotion, stage, triggerBreakSequence]);

  const cancelHold = useCallback(() => {
    if (completedRef.current || stage !== 'sealed') return;
    keyHoldingRef.current = false;
    setHolding(false);
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    setProgress(0);
  }, [stage]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (event.repeat || keyHoldingRef.current) return;
    keyHoldingRef.current = true;
    beginHold();
  };

  const handleKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    keyHoldingRef.current = false;
    cancelHold();
  };

  const ringOffset = RING_CIRCUMFERENCE * (1 - progress);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center px-5 text-center select-none">
      {/* Handwritten greeting above envelope */}
      <motion.p
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0.01 : 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="font-hand text-4xl text-champagne drop-shadow-[0_0_24px_rgba(242,200,121,0.38)] sm:text-5xl"
      >
        {GATE_COPY.addressedTo}
      </motion.p>

      <motion.p
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reducedMotion ? 0.01 : 1, delay: reducedMotion ? 0 : 0.25 }}
        className="mt-2 max-w-xs text-xs leading-relaxed text-ink-secondary sm:text-sm"
      >
        {GATE_COPY.sealedWhisper}
      </motion.p>

      {/* Floating Envelope Stage */}
      <motion.div
        animate={
          reducedMotion || stage !== 'sealed'
            ? { y: 0 }
            : { y: [0, -8, 0] }
        }
        transition={{
          duration: 5.5,
          repeat: stage === 'sealed' && !reducedMotion ? Infinity : 0,
          ease: 'easeInOut',
        }}
        className="relative mt-9 w-full max-w-[340px] sm:max-w-[380px]"
        style={{ perspective: 1200 }}
      >
        {/* Warm radial light burst behind envelope when cracked */}
        <AnimatePresence>
          {stage !== 'sealed' ? (
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-0 -z-10 rounded-full blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(242,200,121,0.55) 0%, rgba(232,160,168,0.32) 45%, transparent 72%)',
              }}
            />
          ) : null}
        </AnimatePresence>

        {/* Letter sliding out on open */}
        <motion.div
          initial={{ y: 12, opacity: 0, scale: 0.94 }}
          animate={
            stage === 'opening'
              ? { y: -88, opacity: 1, scale: 1 }
              : { y: 12, opacity: 0, scale: 0.94 }
          }
          transition={{ duration: reducedMotion ? 0.01 : 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-x-4 top-3 z-10 rounded-2xl border border-champagne/35 bg-gradient-to-b from-[#2A1B5C]/95 to-[#1B1030]/95 p-5 text-left shadow-glow-gold backdrop-blur-xl"
        >
          <p className="font-hand text-2xl text-warm-gold">
            {GATE_COPY.letterInsideTitle}
          </p>
          <p className="font-display mt-1.5 text-sm leading-relaxed text-champagne italic sm:text-base">
            {GATE_COPY.letterInsideSnippet}
          </p>
          <p className="font-hand mt-2 text-right text-lg text-rose-gold">
            {GATE_COPY.letterInsideSignature}
          </p>
        </motion.div>

        {/* Envelope Body */}
        <div
          className={cn(
            'relative aspect-[1.45] w-full overflow-hidden rounded-3xl border border-champagne/25',
            'bg-gradient-to-br from-[#231446]/90 via-[#170C2E]/95 to-[#0F071E]/95',
            'shadow-[0_24px_70px_-16px_rgba(5,2,14,0.9),0_0_40px_-10px_rgba(242,200,121,0.28)] backdrop-blur-xl',
          )}
        >
          {/* Decorative envelope diagonal seam lines */}
          <svg
            viewBox="0 0 380 262"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <path
              d="M0 262 L152 136 M380 262 L228 136"
              stroke="rgba(246, 227, 197, 0.16)"
              strokeWidth="1.2"
            />
            <path
              d="M8 10 L190 152 L372 10"
              stroke="rgba(242, 200, 121, 0.34)"
              strokeWidth="1.4"
            />
            <rect
              x="12"
              y="12"
              width="356"
              height="238"
              rx="18"
              stroke="rgba(246, 227, 197, 0.08)"
              strokeWidth="1"
            />
          </svg>

          {/* Animated Top Flap */}
          <motion.div
            aria-hidden="true"
            style={{ transformOrigin: 'top center' }}
            animate={
              stage === 'opening'
                ? { rotateX: 165, opacity: 0.25 }
                : { rotateX: 0, opacity: 1 }
            }
            transition={{ duration: reducedMotion ? 0.01 : 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-x-0 top-0 h-[58%]"
          >
            <svg viewBox="0 0 380 154" className="h-full w-full" preserveAspectRatio="none">
              <path
                d="M0 0 H380 L190 148 Z"
                fill="rgba(39, 24, 78, 0.72)"
                stroke="rgba(242, 200, 121, 0.38)"
                strokeWidth="1.2"
              />
            </svg>
          </motion.div>

          {/* Central Interactive Wax Seal */}
          <div className="absolute top-[52%] left-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
            <button
              type="button"
              aria-label={GATE_COPY.holdHintPointer}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress * 100)}
              onPointerDown={beginHold}
              onPointerUp={cancelHold}
              onPointerCancel={cancelHold}
              onPointerLeave={cancelHold}
              onKeyDown={handleKeyDown}
              onKeyUp={handleKeyUp}
              onContextMenu={(e) => e.preventDefault()}
              className="group relative flex h-24 w-24 cursor-pointer touch-none items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-warm-gold"
            >
              {/* Hold Progress Ring */}
              <svg
                viewBox="0 0 100 100"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
              >
                <circle
                  cx="50"
                  cy="50"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="rgba(242, 200, 121, 0.18)"
                  strokeWidth="3"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="#F2C879"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={ringOffset}
                  style={{
                    filter: 'drop-shadow(0 0 8px rgba(242, 200, 121, 0.8))',
                  }}
                />
              </svg>

              {/* Wax Seal Disc + Fracture Crack SVG */}
              <motion.div
                animate={
                  stage === 'cracking'
                    ? { scale: [1, 1.14, 0.92], opacity: [1, 1, 0] }
                    : stage === 'opening'
                      ? { scale: 0.7, opacity: 0 }
                      : holding
                        ? { scale: 0.93 }
                        : { scale: 1 }
                }
                transition={{ duration: stage === 'cracking' ? 0.5 : 0.2 }}
                className="relative flex h-[70px] w-[70px] items-center justify-center rounded-full border border-champagne/45 shadow-[0_0_24px_rgba(232,160,168,0.58),inset_0_2px_6px_rgba(255,255,255,0.28)]"
                style={{
                  background:
                    'radial-gradient(circle at 35% 30%, #F7CFD3 0%, #D96B84 38%, #8F2B4D 85%, #631836 100%)',
                }}
              >
                <span className="font-display text-sm font-semibold tracking-widest text-champagne drop-shadow">
                  {GATE_COPY.waxMonogram}
                </span>

                {/* Cracking wax SVG overlay */}
                {stage === 'cracking' ? (
                  <motion.svg
                    viewBox="0 0 70 70"
                    initial={{ opacity: 0, pathLength: 0 }}
                    animate={{ opacity: 1, pathLength: 1 }}
                    transition={{ duration: 0.28 }}
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    <path
                      d="M35 4 L31 24 L42 36 L28 50 L36 66 M10 34 L28 31 L42 36 L60 39"
                      stroke="#F6E3C5"
                      strokeWidth="2.2"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </motion.svg>
                ) : null}
              </motion.div>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Subtle Hold Hint */}
      <div className="mt-7 flex flex-col items-center gap-1.5">
        <div className="flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-warm-gold uppercase">
          <Sparkle size="xs" tone="gold" />
          <span>
            {holding ? GATE_COPY.holdingProgressLabel : GATE_COPY.holdHintPointer}
          </span>
          <Sparkle size="xs" tone="blush" delaySeconds={0.6} />
        </div>
        <p className="text-[11px] text-ink-muted">{GATE_COPY.holdHintKeyboard}</p>
      </div>
    </div>
  );
}
