import { useEffect, useRef } from 'react';
import { SITE_CONFIG } from '@/content/config';
import { useCoarsePointer, useReducedMotion } from '@/hooks';
import { useQuality } from '@/hooks/useQuality';
import { subscribeSecretDiscoveries } from '@/lib/secrets';

type CursorMode = 'default' | 'link' | 'drag' | 'text';

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'star' | 'heart' | 'ring';
}

const SPARK_COLORS = ['#F2C879', '#E8A0A8', '#F7CFD3', '#B9A6FF', '#7DD3FC'] as const;

function detectCursorMode(target: EventTarget | null): CursorMode {
  if (!(target instanceof Element)) return 'default';
  const custom = target.closest('[data-cursor]')?.getAttribute('data-cursor');
  if (custom === 'drag' || custom === 'text' || custom === 'link') return custom;
  if (target.closest('input, textarea, [contenteditable="true"]')) return 'text';
  if (target.closest('a, button, [role="button"], summary, select')) return 'link';
  return 'default';
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  const s = size * 0.65;
  ctx.moveTo(0, s * 0.45);
  ctx.bezierCurveTo(-s * 1.4, -s * 0.4, -s * 0.8, -s * 1.5, 0, -s * 0.55);
  ctx.bezierCurveTo(s * 0.8, -s * 1.5, s * 1.4, -s * 0.4, 0, s * 0.45);
  ctx.fill();
  ctx.restore();
}

function drawFourStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(0, 0, size, 0);
  ctx.quadraticCurveTo(0, 0, 0, size);
  ctx.quadraticCurveTo(0, 0, -size, 0);
  ctx.quadraticCurveTo(0, 0, 0, -size);
  ctx.fill();
  ctx.restore();
}

/**
 * Desktop magnetic celestial cursor + heart/spark trail, and passive touch tap ripples.
 */
export function CursorAndTouchFX() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const coarsePointer = useCoarsePointer();
  const reducedMotion = useReducedMotion();
  const { enableCursorTrail } = useQuality();

  useEffect(() => {
    if (
      reducedMotion ||
      !SITE_CONFIG.features.enableMicroInteractions ||
      typeof window === 'undefined'
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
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

    const particles: SparkParticle[] = [];
    const pointer = { x: -200, y: -200, active: false };
    const ring = { x: -200, y: -200, radius: 14 };
    let mode: CursorMode = 'default';
    let lastSpawn = 0;

    const spawnParticle = (
      x: number,
      y: number,
      kind: SparkParticle['kind'],
      speedScale = 1,
    ) => {
      if (particles.length > 65) particles.shift();
      const angle = Math.random() * Math.PI * 2;
      const speed = (14 + Math.random() * 28) * speedScale;
      particles.push({
        x,
        y,
        vx: kind === 'ring' ? 0 : Math.cos(angle) * speed,
        vy: kind === 'ring' ? 0 : Math.sin(angle) * speed - 12,
        size: kind === 'ring' ? 8 : 3.2 + Math.random() * 3.5,
        life: 0,
        maxLife: kind === 'ring' ? 0.55 : 0.65 + Math.random() * 0.25,
        color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)] ?? '#F2C879',
        kind,
      });
    };

    const onPointerMove = (event: PointerEvent) => {
      if (coarsePointer || event.pointerType === 'touch') return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
      mode = detectCursorMode(event.target);

      const now = performance.now();
      if (enableCursorTrail && now - lastSpawn > 34) {
        lastSpawn = now;
        spawnParticle(
          event.clientX + (Math.random() - 0.5) * 6,
          event.clientY + (Math.random() - 0.5) * 6,
          Math.random() > 0.7 ? 'heart' : 'star',
          0.6,
        );
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      spawnParticle(event.clientX, event.clientY, 'ring', 1);
      const count = coarsePointer ? 5 : 4;
      for (let i = 0; i < count; i++) {
        spawnParticle(
          event.clientX,
          event.clientY,
          i % 2 === 0 ? 'heart' : 'star',
          1.4,
        );
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const unsubSecrets = subscribeSecretDiscoveries(() => {
      const cx = pointer.active ? pointer.x : width * 0.5;
      const cy = pointer.active ? pointer.y : height * 0.42;
      for (let i = 0; i < 14; i++) {
        spawnParticle(cx, cy, i % 3 === 0 ? 'heart' : 'star', 2.4);
      }
    });

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // Update & draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (!p) continue;
        p.life += dt;
        const progress = p.life / p.maxLife;
        if (progress >= 1) {
          particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const alpha = (1 - progress) * 0.85;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = p.color;
        ctx.fillStyle = p.color;

        if (p.kind === 'ring') {
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 8 + progress * 34, 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.kind === 'heart') {
          drawHeart(ctx, p.x, p.y, p.size * (1 - progress * 0.3));
        } else {
          drawFourStar(ctx, p.x, p.y, p.size * (1 - progress * 0.25));
        }
        ctx.restore();
      }

      // Desktop glowing ring cursor
      if (!coarsePointer && pointer.active) {
        ring.x += (pointer.x - ring.x) * 0.22;
        ring.y += (pointer.y - ring.y) * 0.22;

        const targetRadius = mode === 'link' ? 21 : mode === 'drag' ? 18 : mode === 'text' ? 10 : 14;
        ring.radius += (targetRadius - ring.radius) * 0.2;

        ctx.save();
        ctx.strokeStyle =
          mode === 'link'
            ? 'rgba(232, 160, 168, 0.78)'
            : mode === 'drag'
              ? 'rgba(185, 166, 255, 0.82)'
              : 'rgba(242, 200, 121, 0.58)';
        ctx.lineWidth = mode === 'link' ? 1.6 : 1.25;

        if (mode === 'text') {
          ctx.beginPath();
          ctx.moveTo(ring.x, ring.y - 10);
          ctx.lineTo(ring.x, ring.y + 10);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#F6E3C5';
          drawFourStar(ctx, pointer.x, pointer.y, mode === 'link' ? 4.5 : 3.2);
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      unsubSecrets();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, [coarsePointer, enableCursorTrail, reducedMotion]);

  if (reducedMotion || !SITE_CONFIG.features.enableMicroInteractions) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}
