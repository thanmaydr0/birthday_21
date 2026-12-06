import { useEffect, useRef } from 'react';
import { SITE_CONFIG } from '@/content/config';
import { useReducedMotion } from '@/hooks';

export interface CakeFallback2DProps {
  litCount: number;
  cakeCut: boolean;
}

const TOTAL_CANDLES = SITE_CONFIG.ageTurning;

/**
 * Lightweight 2D Canvas birthday cake fallback for weak devices, non-WebGL browsers, or reduced motion.
 */
export function CakeFallback2D({ litCount, cakeCut }: CakeFallback2DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 360;
    const H = 300;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;

    const draw = (now: number) => {
      const t = now * 0.001;
      ctx.clearRect(0, 0, W, H);

      // Ambient warmth behind cake
      const aura = ctx.createRadialGradient(W / 2, 140, 10, W / 2, 150, 150);
      const warmAlpha = litCount > 0 ? 0.16 + (litCount / TOTAL_CANDLES) * 0.24 : 0.12;
      aura.addColorStop(0, `rgba(242, 200, 121, ${warmAlpha})`);
      aura.addColorStop(1, 'rgba(10, 6, 20, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, W, H);

      // Background floating lanterns
      for (let i = 0; i < 4; i++) {
        const lx = 48 + i * 88;
        const ly = 44 + (i % 2) * 20 + (reducedMotion ? 0 : Math.sin(t + i) * 5);
        ctx.fillStyle = 'rgba(242, 200, 121, 0.55)';
        ctx.beginPath();
        ctx.roundRect(lx - 7, ly - 10, 14, 20, 4);
        ctx.fill();
      }

      // Rose-gold platter
      ctx.fillStyle = '#E8A0A8';
      ctx.beginPath();
      ctx.ellipse(W / 2, 250, 128, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#F2C879';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Bottom Tier
      ctx.fillStyle = '#381B4C';
      ctx.beginPath();
      ctx.roundRect(80, 178, 200, 68, 16);
      ctx.fill();

      // Frosting + Drips on bottom tier
      ctx.fillStyle = '#F6E3C5';
      ctx.beginPath();
      ctx.roundRect(78, 174, 204, 18, 9);
      ctx.fill();
      for (let i = 0; i < 9; i++) {
        const dx = 92 + i * 22;
        const dh = 12 + (i % 3) * 7;
        ctx.beginPath();
        ctx.roundRect(dx, 184, 9, dh, 4.5);
        ctx.fill();
      }

      // Top Tier
      ctx.fillStyle = '#4B2262';
      ctx.beginPath();
      ctx.roundRect(116, 122, 128, 56, 14);
      ctx.fill();
      ctx.fillStyle = '#F7CFD3';
      ctx.beginPath();
      ctx.roundRect(114, 118, 132, 15, 7);
      ctx.fill();

      // Separated slice overlay when cut
      if (cakeCut) {
        ctx.save();
        ctx.translate(18, 14);
        ctx.fillStyle = '#E8A0A8';
        ctx.beginPath();
        ctx.moveTo(180, 198);
        ctx.lineTo(232, 232);
        ctx.lineTo(180, 242);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 21 Candles across both tiers
      for (let i = 0; i < TOTAL_CANDLES; i++) {
        const isTop = i < 9;
        const cx = isTop ? 128 + i * 13 : 92 + (i - 9) * 16;
        const cy = isTop ? 118 : 174;
        const isLit = i < litCount;

        ctx.fillStyle = i % 2 === 0 ? '#F2C879' : '#F7CFD3';
        ctx.fillRect(cx - 2, cy - 22, 4, 22);

        if (isLit) {
          const sway = reducedMotion ? 0 : Math.sin(t * 9 + i) * 1.6;
          ctx.save();
          ctx.fillStyle = '#FFAE42';
          ctx.shadowColor = '#F2C879';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.ellipse(cx + sway, cy - 29, 3.2, 6.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFF7D6';
          ctx.beginPath();
          ctx.ellipse(cx + sway, cy - 28, 1.5, 3.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    if (reducedMotion) {
      draw(performance.now());
    } else {
      rafId = window.requestAnimationFrame(draw);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [cakeCut, litCount, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="mx-auto h-[280px] w-[340px] sm:h-[310px] sm:w-[380px]"
    />
  );
}
