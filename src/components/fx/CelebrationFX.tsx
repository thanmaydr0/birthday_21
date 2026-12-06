import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks';
import { useQuality } from '@/hooks/useQuality';

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingLantern {
  x: number;
  y: number;
  vy: number;
  swayAmp: number;
  swayPhase: number;
  scale: number;
  hasWish: boolean;
}

export interface CelebrationFXProps {
  active: boolean;
  fireworks?: boolean;
  lanterns?: boolean;
  wishText?: string;
  intensity?: 'normal' | 'finale';
}

const FIREWORK_COLORS = ['#F2C879', '#FF5FA2', '#E8A0A8', '#7DD3FC', '#F6E3C5'] as const;

/**
 * Reusable canvas fireworks show and rising glowing wish lanterns shared across Cake and Finale.
 */
export function CelebrationFX({
  active,
  fireworks = true,
  lanterns = true,
  wishText = '',
  intensity = 'normal',
}: CelebrationFXProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();
  const { tier } = useQuality();

  useEffect(() => {
    if (!active || reducedMotion || typeof window === 'undefined') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(tier === 'low' ? 1 : 1.75, window.devicePixelRatio || 1);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const sparks: FireworkSpark[] = [];
    const lanternPool: FloatingLantern[] = lanterns
      ? Array.from({ length: intensity === 'finale' ? 16 : 9 }, (_, i) => ({
          x: width * (0.1 + ((i * 0.13) % 0.82)),
          y: height + 40 + i * 55,
          vy: -(32 + (i % 4) * 9),
          swayAmp: 12 + (i % 3) * 6,
          swayPhase: i * 1.1,
          scale: i === 0 ? 1.25 : 0.72 + (i % 3) * 0.18,
          hasWish: i === 0 && wishText.trim().length > 0,
        }))
      : [];

    const spawnBurst = () => {
      const cx = width * (0.18 + Math.random() * 0.64);
      const cy = height * (0.14 + Math.random() * 0.34);
      const color =
        FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)] ?? '#F2C879';
      const count = tier === 'low' ? 24 : intensity === 'finale' ? 48 : 34;

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.2;
        const speed = 70 + Math.random() * 145;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 1.0 + Math.random() * 0.55,
          color,
          size: 1.6 + Math.random() * 2.0,
        });
      }
    };

    if (fireworks) {
      spawnBurst();
      window.setTimeout(spawnBurst, 340);
    }

    let nextBurstAt = performance.now() + (intensity === 'finale' ? 950 : 1450);
    let lastTime = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now * 0.001;

      ctx.clearRect(0, 0, width, height);

      if (fireworks && now >= nextBurstAt) {
        spawnBurst();
        nextBurstAt =
          now + (intensity === 'finale' ? 850 + Math.random() * 750 : 1400 + Math.random() * 1100);
      }

      // Update & draw firework sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        if (!s) continue;
        s.life += dt;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        s.vy += 88 * dt;
        s.vx *= 0.985;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        const alpha = 1 - s.life / s.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw rising wish lanterns
      for (const l of lanternPool) {
        l.y += l.vy * dt;
        if (l.y < -90) {
          l.y = height + 60;
        }
        const lx = l.x + Math.sin(t * 0.9 + l.swayPhase) * l.swayAmp;
        const ly = l.y;
        const w = 22 * l.scale;
        const h = 30 * l.scale;

        ctx.save();
        ctx.translate(lx, ly);

        // Warm outer halo
        const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, w * 1.9);
        aura.addColorStop(0, 'rgba(242, 200, 121, 0.45)');
        aura.addColorStop(1, 'rgba(242, 200, 121, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, w * 1.9, 0, Math.PI * 2);
        ctx.fill();

        // Lantern paper body
        const bodyGrad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
        bodyGrad.addColorStop(0, '#E8A0A8');
        bodyGrad.addColorStop(0.65, '#F2C879');
        bodyGrad.addColorStop(1, '#FFF1D0');
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.roundRect(-w / 2, -h / 2, w, h, 6 * l.scale);
        ctx.fill();

        // Wish text tag carried beneath the hero lantern
        if (l.hasWish) {
          ctx.font = 'italic 13px "Cormorant Garamond", Georgia, serif';
          ctx.fillStyle = '#F6E3C5';
          ctx.textAlign = 'center';
          ctx.fillText(wishText.slice(0, 36), 0, h / 2 + 18);
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    window.addEventListener('resize', resize, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, fireworks, intensity, lanterns, reducedMotion, tier, wishText]);

  if (!active || reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
    />
  );
}
