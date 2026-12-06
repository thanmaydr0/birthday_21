import { motion } from 'framer-motion';
import { Scissors } from 'lucide-react';
import { type PointerEvent, useRef, useState } from 'react';
import { Button, GlassCard, Sparkle } from '@/components/ui';
import { CAKE_COPY } from '@/content/cake';
import { useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';

export interface CakeKnifeCutProps {
  cakeCut: boolean;
  onCutComplete: () => void;
}

/**
 * Interactive knife-drag cut interaction unlocking a hidden birthday note inside the cake slice.
 */
export function CakeKnifeCut({ cakeCut, onCutComplete }: CakeKnifeCutProps) {
  const reducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const [cutProgress, setCutProgress] = useState(0);

  const updateCutFromPointer = (clientX: number) => {
    const track = trackRef.current;
    if (!track || cakeCut) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    setCutProgress((prev) => {
      const next = Math.max(prev, ratio);
      if (next >= 0.86) {
        draggingRef.current = false;
        audioEngine.playSfx('paper');
        audioEngine.playSfx('sparkle');
        onCutComplete();
        return 1;
      }
      return next;
    });
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (cakeCut) return;
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateCutFromPointer(e.clientX);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || cakeCut) return;
    updateCutFromPointer(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
    if (!cakeCut && cutProgress < 0.86) {
      setCutProgress(0);
    }
  };

  if (cakeCut) {
    return (
      <motion.div
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reducedMotion ? 0.01 : 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto w-full max-w-xl"
      >
        <GlassCard glow="gold" padding="lg" className="text-center">
          <div className="mb-2 flex items-center justify-center gap-2 text-xs tracking-[0.2em] text-warm-gold uppercase">
            <Sparkle size="xs" tone="gold" />
            <span>{CAKE_COPY.cutStep.hiddenNoteTitle}</span>
            <Sparkle size="xs" tone="blush" delaySeconds={0.7} />
          </div>
          <p className="font-display text-xl leading-relaxed text-champagne italic sm:text-2xl">
            {CAKE_COPY.cutStep.hiddenNoteBody}
          </p>
          <p className="font-hand mt-4 text-2xl text-rose-gold">
            {CAKE_COPY.cutStep.hiddenNoteSignature}
          </p>
        </GlassCard>
      </motion.div>
    );
  }

  return (
    <GlassCard padding="md" className="mx-auto w-full max-w-md text-center">
      <h2 className="font-display text-2xl font-semibold text-champagne">
        {CAKE_COPY.cutStep.heading}
      </h2>
      <p className="mt-1 text-xs text-ink-secondary">
        {CAKE_COPY.cutStep.instruction}
      </p>

      <div
        ref={trackRef}
        data-cursor="drag"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative my-5 flex h-12 w-full cursor-ew-resize touch-none items-center overflow-hidden rounded-full border border-warm-gold/40 bg-midnight/75 px-3"
      >
        <div
          style={{ width: `${Math.round(cutProgress * 100)}%` }}
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-warm-gold/30 to-rose-gold/45 transition-[width] duration-75"
        />
        <div
          style={{ left: `calc(${Math.round(cutProgress * 84)}% + 8px)` }}
          className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full bg-warm-gold text-midnight shadow-glow-gold"
        >
          <Scissors className="h-4 w-4" />
        </div>
      </div>

      <Button
        size="sm"
        variant="ghost"
        onClick={() => {
          audioEngine.playSfx('paper');
          audioEngine.playSfx('sparkle');
          onCutComplete();
        }}
      >
        {CAKE_COPY.cutStep.buttonFallback}
      </Button>
    </GlassCard>
  );
}
