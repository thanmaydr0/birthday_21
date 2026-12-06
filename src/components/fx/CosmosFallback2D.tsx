import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks';
import { getParallaxTarget } from '@/hooks/useMotionParallax';
import { useQuality } from '@/hooks/useQuality';
import { useMoodStore } from '@/lib/mood';

interface Star2D {
  x: number;
  y: number;
  radius: number;
  depth: number;
  phase: number;
  speed: number;
  color: string;
}

interface ShootingStar2D {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

const STAR_COLORS = ['#F6E3C5', '#F2C879', '#F7CFD3', '#B9A6FF', '#FFFFFF'] as const;

/**
 * Lightweight 2D Canvas starfield fallback when WebGL is disabled or unavailable.
 */
export function CosmosFallback2D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();
  const { starCount, enableShootingStars } = useQuality();
  const mood = useMoodStore((s) => s.mood);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = Math.min(480, Math.max(120, Math.floor(starCount * 0.4)));
    const stars: Star2D[] = Array.from({ length: count }, (_, idx) => {
      const depth = idx % 3 === 0 ? 1 : idx % 3 === 1 ? 0.65 : 0.35;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.6 + Math.random() * 1.45 * depth,
        depth,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 1.8,
        color: STAR_COLORS[idx % STAR_COLORS.length] ?? '#F6E3C5',
      };
    });

    const shooting: ShootingStar2D = {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
    };
    let nextShootAt = performance.now() + 3500;
    let currentPx = 0;
    let currentPy = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now * 0.001;

      const target = getParallaxTarget();
      currentPx += (target.x - currentPx) * 0.05;
      currentPy += (target.y - currentPy) * 0.05;

      const currentMood = useMoodStore.getState().mood;
      ctx.clearRect(0, 0, width, height);

      // Soft nebula wash
      const gradA = ctx.createRadialGradient(
        width * 0.22 + currentPx * 24,
        height * 0.2 - currentPy * 24,
        10,
        width * 0.22,
        height * 0.2,
        Math.max(width, height) * 0.65,
      );
      gradA.addColorStop(0, currentMood.nebula);
      gradA.addColorStop(1, 'transparent');
      ctx.fillStyle = gradA;
      ctx.fillRect(0, 0, width, height);

      const gradB = ctx.createRadialGradient(
        width * 0.78 - currentPx * 20,
        height * 0.75 + currentPy * 20,
        10,
        width * 0.78,
        height * 0.75,
        Math.max(width, height) * 0.6,
      );
      gradB.addColorStop(0, currentMood.glow);
      gradB.addColorStop(1, 'transparent');
      ctx.fillStyle = gradB;
      ctx.fillRect(0, 0, width, height);

      // Stars
      for (const star of stars) {
        const px = (star.x + currentPx * star.depth * 26 + width) % width;
        const py = (star.y - currentPy * star.depth * 26 + height) % height;
        const twinkle = reducedMotion
          ? 0.75
          : 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(t * star.speed + star.phase));

        ctx.globalAlpha = twinkle;
        ctx.fillStyle = star.color;
        ctx.beginPath();
        ctx.arc(px, py, star.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Occasional shooting star
      if (enableShootingStars && !reducedMotion) {
        if (!shooting.active && now >= nextShootAt) {
          shooting.active = true;
          shooting.x = width * (0.15 + Math.random() * 0.55);
          shooting.y = height * (0.08 + Math.random() * 0.28);
          shooting.vx = 520 + Math.random() * 240;
          shooting.vy = 210 + Math.random() * 140;
          shooting.life = 0;
          shooting.maxLife = 0.9;
          nextShootAt = now + 5500 + Math.random() * 6500;
        }
        if (shooting.active) {
          shooting.life += dt;
          const progress = shooting.life / shooting.maxLife;
          if (progress >= 1) {
            shooting.active = false;
          } else {
            const x = shooting.x + shooting.vx * shooting.life;
            const y = shooting.y + shooting.vy * shooting.life;
            const alpha = Math.sin(progress * Math.PI);
            const tail = ctx.createLinearGradient(x, y, x - 95, y - 38);
            tail.addColorStop(0, `rgba(246, 227, 197, ${alpha})`);
            tail.addColorStop(1, 'rgba(242, 200, 121, 0)');
            ctx.strokeStyle = tail;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x - 95, y - 38);
            ctx.stroke();
          }
        }
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    if (reducedMotion) {
      drawFrame(performance.now());
    } else {
      rafId = window.requestAnimationFrame(drawFrame);
    }

    window.addEventListener('resize', resize, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [enableShootingStars, reducedMotion, starCount, mood]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  );
}
