import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Eye, Sparkles, Ticket } from 'lucide-react';
import {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Button, Sparkle, useToast } from '@/components/ui';
import { type BirthdayCoupon, COUPONS_COPY, type CouponAccent } from '@/content/coupons';
import { useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';
import { launchConfettiCannons } from '@/lib/celebration';
import { cn } from '@/lib/cn';
import { useProgress } from '@/lib/progress';

const REVEAL_THRESHOLD = 0.55;
const BRUSH_DIAMETER_CSS = 44;

const ACCENT_CLASSES: Record<
  CouponAccent,
  { border: string; badge: string; glow: string; foilTop: string; foilBottom: string }
> = {
  blue: {
    border: 'border-sky-300/35',
    badge: 'border-sky-300/40 bg-sky-400/15 text-sky-200',
    glow: 'shadow-[0_0_28px_-6px_rgba(125,211,252,0.35)]',
    foilTop: '#243B6B',
    foilBottom: '#4A316E',
  },
  gold: {
    border: 'border-warm-gold/40',
    badge: 'border-warm-gold/45 bg-warm-gold/15 text-warm-gold',
    glow: 'shadow-glow-gold',
    foilTop: '#5B4026',
    foilBottom: '#34224A',
  },
  rose: {
    border: 'border-rose-gold/40',
    badge: 'border-rose-gold/45 bg-rose-gold/15 text-blush',
    glow: 'shadow-glow-rose',
    foilTop: '#5C2C46',
    foilBottom: '#2F1B49',
  },
  lavender: {
    border: 'border-soft-lavender/40',
    badge: 'border-soft-lavender/45 bg-soft-lavender/15 text-soft-lavender',
    glow: 'shadow-glass',
    foilTop: '#33245D',
    foilBottom: '#573668',
  },
};

export interface ScratchCouponCardProps {
  coupon: BirthdayCoupon;
}

/**
 * Perforated cosmic birthday coupon with 60fps canvas foil scratching (~55% reveal),
 * accessible reveal toggle, persisted stamp seal, and confetti celebration.
 */
export function ScratchCouponCard({ coupon }: ScratchCouponCardProps) {
  const reducedMotion = useReducedMotion();
  const { pushToast } = useToast();

  const revealedCouponIds = useProgress((s) => s.revealedCouponIds);
  const redeemedCouponIds = useProgress((s) => s.redeemedCouponIds);
  const markCouponRevealed = useProgress((s) => s.markCouponRevealed);
  const redeemCoupon = useProgress((s) => s.redeemCoupon);

  const isRevealed = revealedCouponIds.includes(coupon.id);
  const isRedeemed = redeemedCouponIds.includes(coupon.id);
  const revealed = isRevealed || isRedeemed;

  const [scratchPct, setScratchPct] = useState(0);
  const [dissolving, setDissolving] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const hasScratchedRef = useRef(false);
  const lastWidthRef = useRef(0);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const lastCheckAtRef = useRef(0);

  const theme = ACCENT_CLASSES[coupon.accent];

  const paintFoil = useCallback(
    (canvas: HTMLCanvasElement, cssWidth: number, cssHeight: number) => {
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx || cssWidth <= 0 || cssHeight <= 0) return;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';

      // Starlight-plum to warm-gold metallic foil base
      const grad = ctx.createLinearGradient(0, 0, cssWidth, cssHeight);
      grad.addColorStop(0, theme.foilTop);
      grad.addColorStop(0.45, '#8A6B4A');
      grad.addColorStop(0.55, '#D4AF72');
      grad.addColorStop(0.75, '#68455C');
      grad.addColorStop(1, theme.foilBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cssWidth, cssHeight);

      // Subtle diagonal foil sheen stripes
      ctx.strokeStyle = 'rgba(246, 227, 197, 0.14)';
      ctx.lineWidth = 10;
      for (let offset = -cssHeight; offset < cssWidth + cssHeight; offset += 28) {
        ctx.beginPath();
        ctx.moveTo(offset, 0);
        ctx.lineTo(offset + cssHeight * 0.7, cssHeight);
        ctx.stroke();
      }

      // Scattered micro star specks on the foil
      ctx.fillStyle = 'rgba(251, 246, 238, 0.45)';
      for (let idx = 0; idx < 22; idx += 1) {
        const px = ((idx * 73 + 19) % 97) * (cssWidth / 97);
        const py = ((idx * 41 + 11) % 89) * (cssHeight / 89);
        const radius = idx % 3 === 0 ? 1.5 : 1;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Centered foil prompt etched onto the scratch layer itself
      ctx.fillStyle = 'rgba(251, 246, 238, 0.92)';
      ctx.font = '500 13px "DM Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`✦  ${COUPONS_COPY.scratchHint}  ✦`, cssWidth / 2, cssHeight / 2);

      hasScratchedRef.current = false;
      setScratchPct(0);
    },
    [theme.foilBottom, theme.foilTop],
  );

  useEffect(() => {
    if (revealed) return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const handleResize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      // Avoid wiping partial touch progress when mobile browser chrome toggles height
      if (hasScratchedRef.current && Math.abs(rect.width - lastWidthRef.current) < 4) {
        return;
      }
      lastWidthRef.current = rect.width;
      paintFoil(canvas, rect.width, rect.height);
    };

    handleResize();

    if (typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(handleResize);
    obs.observe(container);
    return () => {
      obs.disconnect();
    };
  }, [paintFoil, revealed]);

  const finishReveal = useCallback(() => {
    if (dissolving || revealed) return;
    setDissolving(true);
    audioEngine.playSfx('sparkle');
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(24);
    }

    if (reducedMotion) {
      markCouponRevealed(coupon.id);
      setDissolving(false);
      return;
    }

    window.setTimeout(() => {
      markCouponRevealed(coupon.id);
      setDissolving(false);
    }, 280);
  }, [coupon.id, dissolving, markCouponRevealed, reducedMotion, revealed]);

  const computeClearedFraction = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx || canvas.width === 0 || canvas.height === 0) return 0;

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    // Stride 64 bytes (= every 16 pixels) keeps scratch percentage math sub-millisecond
    const byteStep = 64;
    let sampled = 0;
    let cleared = 0;
    for (let i = 3; i < imgData.length; i += byteStep) {
      sampled += 1;
      if ((imgData[i] ?? 255) < 72) {
        cleared += 1;
      }
    }
    return sampled > 0 ? cleared / sampled : 0;
  }, []);

  const scratchSegment = useCallback(
    (x: number, y: number, prev: { x: number; y: number } | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      hasScratchedRef.current = true;
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (prev) {
        // Feathered outer pass + clean core pass for organic foil scratch texture
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
        ctx.lineWidth = BRUSH_DIAMETER_CSS + 8;
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(x, y);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(0, 0, 0, 1)';
        ctx.lineWidth = BRUSH_DIAMETER_CSS;
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(x, y);
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(0, 0, 0, 1)';
        ctx.beginPath();
        ctx.arc(x, y, BRUSH_DIAMETER_CSS / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      const now = performance.now();
      if (now - lastCheckAtRef.current >= 140) {
        lastCheckAtRef.current = now;
        const fraction = computeClearedFraction();
        setScratchPct(Math.min(100, Math.round(fraction * 100)));
        if (fraction >= REVEAL_THRESHOLD) {
          drawingRef.current = false;
          finishReveal();
        }
      }
    },
    [computeClearedFraction, finishReveal],
  );

  const getLocalCoords = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (revealed || dissolving) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getLocalCoords(e);
    lastPtRef.current = pt;
    audioEngine.playSfx('paper');
    scratchSegment(pt.x, pt.y, null);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || revealed || dissolving) return;
    const pt = getLocalCoords(e);
    scratchSegment(pt.x, pt.y, lastPtRef.current);
    lastPtRef.current = pt;
  };

  const handlePointerEnd = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPtRef.current = null;
    const fraction = computeClearedFraction();
    setScratchPct(Math.min(100, Math.round(fraction * 100)));
    if (fraction >= REVEAL_THRESHOLD) {
      finishReveal();
    }
  };

  const handleRedeem = () => {
    const firstRedeem = redeemCoupon(coupon.id, 10);
    if (!firstRedeem) return;

    audioEngine.playSfx('chime');
    launchConfettiCannons(reducedMotion);
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([25, 35, 35]);
    }
    pushToast({
      title: COUPONS_COPY.redeemToastTitle,
      description: COUPONS_COPY.redeemToastBody,
      tone: 'star',
    });
  };

  return (
    <article
      className={cn(
        'relative overflow-visible rounded-3xl border bg-deep-plum/70 p-5 backdrop-blur-xl transition-shadow duration-500 sm:p-6',
        theme.border,
        theme.glow,
      )}
    >
      {/* Side perforated notches mimicking a tear-off pass */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-14 -left-3 h-6 w-6 rounded-full border-r border-champagne/20 bg-midnight"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-14 -right-3 h-6 w-6 rounded-full border-l border-champagne/20 bg-midnight"
      />

      {/* Ticket Stub Header */}
      <div className="flex items-center justify-between gap-2 border-b border-dashed border-champagne/20 pb-3.5">
        <div className="flex items-center gap-2">
          <Ticket className="h-4 w-4 text-warm-gold" />
          <span className="font-mono text-[11px] tracking-wider text-ink-secondary">
            {coupon.ticketNumber}
          </span>
        </div>
        <span
          className={cn(
            'rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide',
            theme.badge,
          )}
        >
          {coupon.badge}
        </span>
      </div>

      {/* Scratchable Prize Body */}
      <div
        ref={containerRef}
        className="relative mt-4 min-h-44 overflow-hidden rounded-2xl border border-champagne/15 bg-midnight/65 p-4 sm:p-5"
      >
        <div
          className={cn(
            'transition-opacity duration-300',
            revealed ? 'opacity-100' : 'pointer-events-none opacity-85 select-none',
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-xl font-semibold text-champagne sm:text-2xl">
              {coupon.title}
            </h3>
            <Sparkle size="xs" tone={coupon.accent === 'blue' ? 'blue' : 'gold'} />
          </div>

          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            {coupon.description}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-[11px] tracking-wider text-ink-muted uppercase">
              {coupon.expires}
            </span>

            {isRedeemed ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-warm-gold">
                <CheckCircle2 className="h-4 w-4" />
                {COUPONS_COPY.alreadyRedeemedNote}
              </span>
            ) : revealed ? (
              <Button
                size="sm"
                variant="glow"
                leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                onClick={handleRedeem}
              >
                {COUPONS_COPY.redeemButtonLabel}
              </Button>
            ) : null}
          </div>
        </div>

        {/* REDEEMED Ink Stamp Seal */}
        <AnimatePresence>
          {isRedeemed ? (
            <motion.div
              aria-hidden="true"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.7, rotate: -18 }}
              animate={{ opacity: 0.92, scale: 1, rotate: -9 }}
              transition={{ type: 'spring', stiffness: 280, damping: 20 }}
              className="pointer-events-none absolute top-3 right-3 rounded-xl border-2 border-warm-gold/80 bg-midnight/75 px-3 py-1 font-mono text-xs font-bold tracking-[0.22em] text-warm-gold uppercase shadow-glow-gold backdrop-blur-sm"
            >
              {COUPONS_COPY.redeemedStampText}
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Scratch-off Metallic Canvas Layer */}
        {!revealed ? (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            className={cn(
              'absolute inset-0 h-full w-full touch-none cursor-grab transition-opacity duration-300 active:cursor-grabbing',
              dissolving && 'pointer-events-none opacity-0',
            )}
          />
        ) : null}
      </div>

      {/* Accessible Reveal Alternative + Scratch Percentage Bar */}
      {!revealed ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <span className="tabular-nums">
              {scratchPct}% {COUPONS_COPY.scratchProgressLabel}
            </span>
          </div>
          <Button
            size="sm"
            variant="ghost"
            leftIcon={<Eye className="h-3.5 w-3.5" />}
            onClick={finishReveal}
          >
            {COUPONS_COPY.revealButtonLabel}
          </Button>
        </div>
      ) : null}
    </article>
  );
}
