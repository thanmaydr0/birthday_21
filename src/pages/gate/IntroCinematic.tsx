import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Sparkle } from '@/components/ui';
import { GATE_COPY } from '@/content/gate';
import { useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';

export interface IntroCinematicProps {
  onComplete: () => void;
}

// 10 stars forming a balanced celestial heart constellation ("Us")
const HEART_STARS: ReadonlyArray<{ x: number; y: number }> = [
  { x: 50, y: 34 },
  { x: 37, y: 21 },
  { x: 22, y: 24 },
  { x: 16, y: 40 },
  { x: 28, y: 60 },
  { x: 50, y: 82 },
  { x: 72, y: 60 },
  { x: 84, y: 40 },
  { x: 78, y: 24 },
  { x: 63, y: 21 },
];

const HEART_EDGES: ReadonlyArray<readonly [number, number]> = [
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

const LINE_INTERVAL_MS = 2250;
const SKIP_DELAY_MS = 2000;
const WARP_DURATION_MS = 1050;

/**
 * 14-second skippable intro sequence: poetic lines over stars, self-drawing heart constellation, and star-warp exit.
 */
export function IntroCinematic({ onComplete }: IntroCinematicProps) {
  const reducedMotion = useReducedMotion();
  const lines = GATE_COPY.intro.lines;

  const [lineIndex, setLineIndex] = useState(0);
  const [canSkip, setCanSkip] = useState(false);
  const [warping, setWarping] = useState(false);
  const finishedRef = useRef(false);

  const triggerWarpAndFinish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;

    if (reducedMotion) {
      onComplete();
      return;
    }

    setWarping(true);
    audioEngine.playSfx('whoosh');
    window.setTimeout(() => {
      onComplete();
    }, WARP_DURATION_MS);
  }, [onComplete, reducedMotion]);

  useEffect(() => {
    const skipTimer = window.setTimeout(() => {
      setCanSkip(true);
    }, reducedMotion ? 200 : SKIP_DELAY_MS);

    const stepMs = reducedMotion ? 1600 : LINE_INTERVAL_MS;
    const interval = window.setInterval(() => {
      setLineIndex((prev) => {
        if (prev >= lines.length - 1) {
          window.clearInterval(interval);
          window.setTimeout(triggerWarpAndFinish, reducedMotion ? 600 : 1400);
          return prev;
        }
        audioEngine.playSfx('chime');
        return prev + 1;
      });
    }, stepMs);

    return () => {
      window.clearTimeout(skipTimer);
      window.clearInterval(interval);
    };
  }, [lines.length, reducedMotion, triggerWarpAndFinish]);

  const activeLine = lines[lineIndex] ?? lines[0];
  const progressRatio = (lineIndex + 1) / Math.max(1, lines.length);
  const litEdgeCount = Math.max(1, Math.round(progressRatio * HEART_EDGES.length));

  return (
    <div className="relative mx-auto flex w-full max-w-2xl flex-col items-center px-5 text-center">
      {/* Self-drawing "Us" Heart Constellation */}
      <div className="relative mb-7 h-44 w-44 sm:h-52 sm:w-52">
        <svg viewBox="0 0 100 100" aria-hidden="true" className="h-full w-full overflow-visible">
          <defs>
            <radialGradient id="heartGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(242, 200, 121, 0.28)" />
              <stop offset="60%" stopColor="rgba(232, 160, 168, 0.12)" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
          </defs>

          <circle cx="50" cy="50" r="46" fill="url(#heartGlow)" />

          {HEART_EDGES.slice(0, litEdgeCount).map(([fromIdx, toIdx], idx) => {
            const from = HEART_STARS[fromIdx];
            const to = HEART_STARS[toIdx];
            if (!from || !to) return null;
            return (
              <motion.line
                key={`${fromIdx}-${toIdx}`}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={idx % 2 === 0 ? '#F2C879' : '#E8A0A8'}
                strokeWidth="0.9"
                strokeLinecap="round"
                initial={reducedMotion ? { pathLength: 1, opacity: 0.85 } : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.85 }}
                transition={{ duration: reducedMotion ? 0.01 : 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
            );
          })}

          {HEART_STARS.map((star, idx) => {
            const isLit = idx <= litEdgeCount;
            return (
              <motion.g
                key={idx}
                initial={{ opacity: 0.15, scale: 0.6 }}
                animate={{
                  opacity: isLit ? 1 : 0.2,
                  scale: isLit ? 1 : 0.7,
                }}
                transition={{ duration: reducedMotion ? 0.01 : 0.5 }}
              >
                <circle
                  cx={star.x}
                  cy={star.y}
                  r={isLit ? 2.2 : 1.3}
                  fill={isLit ? '#F6E3C5' : '#A79AB8'}
                  style={
                    isLit
                      ? { filter: 'drop-shadow(0 0 5px rgba(242,200,121,0.95))' }
                      : undefined
                  }
                />
              </motion.g>
            );
          })}
        </svg>

        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: litEdgeCount >= HEART_EDGES.length ? 1 : 0.4 }}
          transition={{ duration: 0.8 }}
          className="font-hand absolute inset-0 flex items-center justify-center text-2xl text-champagne"
        >
          {GATE_COPY.intro.constellationLabel}
        </motion.span>
      </div>

      {/* Lyric Lines */}
      <div className="min-h-36 sm:min-h-32">
        <AnimatePresence mode="wait">
          {activeLine ? (
            <motion.div
              key={activeLine.id}
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12, filter: 'blur(4px)' }}
              transition={{ duration: reducedMotion ? 0.01 : 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-3"
            >
              <p className="font-display text-2xl leading-snug font-medium text-champagne sm:text-4xl">
                {activeLine.text}
              </p>
              {activeLine.subtext ? (
                <p className="font-hand text-xl text-rose-gold sm:text-2xl">
                  {activeLine.subtext}
                </p>
              ) : null}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Progress dots & Skip button after 2s */}
      <div className="mt-8 flex flex-col items-center gap-5">
        <div className="flex items-center gap-2" aria-hidden="true">
          {lines.map((item, idx) => (
            <span
              key={item.id}
              className={
                idx === lineIndex
                  ? 'h-1.5 w-6 rounded-full bg-warm-gold transition-all duration-300'
                  : idx < lineIndex
                    ? 'h-1.5 w-1.5 rounded-full bg-rose-gold/80'
                    : 'h-1.5 w-1.5 rounded-full bg-champagne/20'
              }
            />
          ))}
        </div>

        <AnimatePresence>
          {canSkip ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              <Button
                variant="glass"
                size="sm"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                onClick={triggerWarpAndFinish}
              >
                {GATE_COPY.intro.skipCta}
              </Button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Camera-fly star warp overlay */}
      <AnimatePresence>
        {warping ? (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 2.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: WARP_DURATION_MS / 1000, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-radial from-champagne/40 via-indigo/75 to-midnight"
          >
            <Sparkle size="lg" tone="champagne" />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
