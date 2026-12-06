import { type PointerEvent, useEffect, useRef } from 'react';
import { REASONS_COPY, type ReasonCategory, type ReasonEntry } from '@/content/reasons';
import { useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';

export interface ReasonsJarCanvasProps {
  reasons: readonly ReasonEntry[];
  foundIds: readonly string[];
  activeFloatingId: string | null;
  shakeNonce: number;
  onPullReason: (reason: ReasonEntry) => void;
}

interface JarBody {
  reason: ReasonEntry;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rotation: number;
  vr: number;
  kind: 'heart' | 'star';
  phase: number;
}

const CATEGORY_COLORS: Record<ReasonCategory, string> = {
  tiny: '#7DD3FC',
  big: '#F2C879',
  funny: '#FF5FA2',
};

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 19.31 + 41.7) * 43758.5453;
  return x - Math.floor(x);
}

function drawTokenHeart(
  ctx: CanvasRenderingContext2D,
  size: number,
) {
  ctx.beginPath();
  ctx.moveTo(0, size * 0.48);
  ctx.bezierCurveTo(-size * 1.35, -size * 0.35, -size * 0.78, -size * 1.42, 0, -size * 0.52);
  ctx.bezierCurveTo(size * 0.78, -size * 1.42, size * 1.35, -size * 0.35, 0, size * 0.48);
  ctx.closePath();
  ctx.fill();
}

function drawTokenStar(
  ctx: CanvasRenderingContext2D,
  size: number,
) {
  ctx.beginPath();
  const spikes = 4;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? size : size * 0.38;
    const a = (i * Math.PI) / spikes - Math.PI / 2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

/**
 * Interactive 2D canvas glass star jar with custom elastic containment, stirring, and floating reveals.
 */
export function ReasonsJarCanvas({
  reasons,
  foundIds,
  activeFloatingId,
  shakeNonce,
  onPullReason,
}: ReasonsJarCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();

  const foundSetRef = useRef(new Set(foundIds));
  const floatingIdRef = useRef<string | null>(activeFloatingId);
  const onPullRef = useRef(onPullReason);
  const bodiesRef = useRef<JarBody[]>([]);
  const pointerPosRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  useEffect(() => {
    foundSetRef.current = new Set(foundIds);
  }, [foundIds]);

  useEffect(() => {
    floatingIdRef.current = activeFloatingId;
  }, [activeFloatingId]);

  useEffect(() => {
    onPullRef.current = onPullReason;
  }, [onPullReason]);

  // Apply shake impulse whenever shakeNonce increments
  useEffect(() => {
    if (shakeNonce === 0) return;
    for (const body of bodiesRef.current) {
      body.vx += (Math.random() - 0.5) * 420;
      body.vy -= 260 + Math.random() * 240;
      body.vr = (Math.random() - 0.5) * 8;
    }
  }, [shakeNonce]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 320;
    const H = 390;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Initialize physics tokens deterministically inside the jar belly
    bodiesRef.current = reasons.map((reason, idx) => ({
      reason,
      x: 92 + seededUnit(idx * 3 + 1) * 136,
      y: 165 + seededUnit(idx * 3 + 2) * 165,
      vx: (seededUnit(idx * 5 + 3) - 0.5) * 20,
      vy: 0,
      radius: 11.5,
      rotation: (seededUnit(idx * 7 + 4) - 0.5) * 0.6,
      vr: 0,
      kind: idx % 2 === 0 ? 'heart' : 'star',
      phase: seededUnit(idx * 9 + 5) * Math.PI * 2,
    }));

    const jarLeft = 66;
    const jarRight = 254;
    const jarTopShoulder = 118;
    const jarBottom = 348;

    let lastTime = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;
      const t = now * 0.001;

      const bodies = bodiesRef.current;
      const floatingId = floatingIdRef.current;

      // Step physics
      if (!reducedMotion) {
        for (const b of bodies) {
          if (b.reason.id === floatingId) {
            // Float gracefully out of the jar mouth
            b.x += (W / 2 - b.x) * 0.12;
            b.y += (34 - b.y) * 0.1;
            b.rotation += 0.04;
            continue;
          }

          b.vy += 290 * dt; // gentle gravity
          b.vx *= 0.985;
          b.vy *= 0.985;
          b.vr *= 0.95;

          // Subtle stir from pointer hover
          if (pointerPosRef.current.active) {
            const dx = b.x - pointerPosRef.current.x;
            const dy = b.y - pointerPosRef.current.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 2800 && distSq > 4) {
              const dist = Math.sqrt(distSq);
              b.vx += (dx / dist) * 12;
              b.vy += (dy / dist) * 10 - 6;
            }
          }

          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.rotation += b.vr * dt;

          // Jar walls & curved shoulder containment
          const minX = jarLeft + b.radius + 6;
          const maxX = jarRight - b.radius - 6;
          if (b.x < minX) {
            b.x = minX;
            b.vx = Math.abs(b.vx) * 0.45;
          } else if (b.x > maxX) {
            b.x = maxX;
            b.vx = -Math.abs(b.vx) * 0.45;
          }

          if (b.y > jarBottom - b.radius - 6) {
            b.y = jarBottom - b.radius - 6;
            b.vy = -Math.abs(b.vy) * 0.35;
          } else if (b.y < jarTopShoulder + b.radius) {
            b.y = jarTopShoulder + b.radius;
            b.vy = Math.abs(b.vy) * 0.35;
          }
        }

        // Pairwise soft collisions so hearts & stars stack naturally
        for (let i = 0; i < bodies.length; i++) {
          const a = bodies[i];
          if (!a || a.reason.id === floatingId) continue;
          for (let j = i + 1; j < bodies.length; j++) {
            const b = bodies[j];
            if (!b || b.reason.id === floatingId) continue;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const minDist = a.radius + b.radius + 1.5;
            const distSq = dx * dx + dy * dy;
            if (distSq < minDist * minDist && distSq > 0.001) {
              const dist = Math.sqrt(distSq);
              const overlap = (minDist - dist) * 0.5;
              const nx = dx / dist;
              const ny = dy / dist;
              a.x -= nx * overlap;
              a.y -= ny * overlap;
              b.x += nx * overlap;
              b.y += ny * overlap;

              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const sep = rvx * nx + rvy * ny;
              if (sep < 0) {
                const impulse = -sep * 0.45;
                a.vx -= nx * impulse;
                a.vy -= ny * impulse;
                b.vx += nx * impulse;
                b.vy += ny * impulse;
              }
            }
          }
        }
      }

      // Draw Jar & Tokens
      ctx.clearRect(0, 0, W, H);

      // Soft warm glow behind jar
      const bgAura = ctx.createRadialGradient(W / 2, 240, 20, W / 2, 240, 155);
      bgAura.addColorStop(0, 'rgba(242, 200, 121, 0.22)');
      bgAura.addColorStop(0.55, 'rgba(232, 160, 168, 0.12)');
      bgAura.addColorStop(1, 'rgba(10, 6, 20, 0)');
      ctx.fillStyle = bgAura;
      ctx.fillRect(0, 0, W, H);

      // Jar Glass Body Path
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(116, 78);
      ctx.lineTo(204, 78);
      ctx.quadraticCurveTo(212, 98, 236, 114);
      ctx.quadraticCurveTo(258, 128, 258, 156);
      ctx.lineTo(258, 326);
      ctx.quadraticCurveTo(258, 356, 226, 356);
      ctx.lineTo(94, 356);
      ctx.quadraticCurveTo(62, 356, 62, 326);
      ctx.lineTo(62, 156);
      ctx.quadraticCurveTo(62, 128, 84, 114);
      ctx.quadraticCurveTo(108, 98, 116, 78);
      ctx.closePath();

      const glassGrad = ctx.createLinearGradient(62, 80, 258, 356);
      glassGrad.addColorStop(0, 'rgba(246, 227, 197, 0.1)');
      glassGrad.addColorStop(0.5, 'rgba(42, 27, 92, 0.28)');
      glassGrad.addColorStop(1, 'rgba(27, 16, 48, 0.45)');
      ctx.fillStyle = glassGrad;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(242, 200, 121, 0.5)';
      ctx.stroke();

      // Clip tokens inside jar except the active floating token
      ctx.save();
      ctx.clip();

      for (const b of bodies) {
        if (b.reason.id === floatingId) continue;
        const isFound = foundSetRef.current.has(b.reason.id);
        const pulse = reducedMotion ? 0.85 : 0.65 + 0.35 * Math.sin(t * 2.2 + b.phase);
        const baseColor = isFound ? '#F2C879' : CATEGORY_COLORS[b.reason.category];

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rotation);
        ctx.globalAlpha = isFound ? 0.96 : 0.78 * pulse;
        ctx.fillStyle = baseColor;
        ctx.shadowColor = baseColor;
        ctx.shadowBlur = isFound ? 14 : 9;

        if (b.kind === 'heart') {
          drawTokenHeart(ctx, b.radius * 0.95);
        } else {
          drawTokenStar(ctx, b.radius * 0.98);
        }
        ctx.restore();
      }
      ctx.restore();

      // Specular glass highlight stripe
      ctx.beginPath();
      ctx.moveTo(82, 146);
      ctx.lineTo(82, 318);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Gold rim collar & cork lip
      ctx.beginPath();
      ctx.roundRect(108, 66, 104, 14, 7);
      ctx.fillStyle = 'rgba(242, 200, 121, 0.26)';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = 'rgba(242, 200, 121, 0.72)';
      ctx.stroke();
      ctx.restore();

      // Floating selected token above the jar mouth
      if (floatingId) {
        const floatingBody = bodies.find((b) => b.reason.id === floatingId);
        if (floatingBody) {
          ctx.save();
          ctx.translate(floatingBody.x, floatingBody.y);
          ctx.rotate(floatingBody.rotation);
          ctx.scale(1.38, 1.38);
          ctx.fillStyle = '#F6E3C5';
          ctx.shadowColor = '#F2C879';
          ctx.shadowBlur = 22;
          if (floatingBody.kind === 'heart') {
            drawTokenHeart(ctx, floatingBody.radius);
          } else {
            drawTokenStar(ctx, floatingBody.radius);
          }
          ctx.restore();
        }
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(frame);
      }
    };

    if (reducedMotion) {
      frame(performance.now());
    } else {
      rafId = window.requestAnimationFrame(frame);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reasons, reducedMotion]);

  const toLogicalCoords = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * 320,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * 390,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const pt = toLogicalCoords(e);
    pointerPosRef.current = { x: pt.x, y: pt.y, active: true };
  };

  const handlePointerLeave = () => {
    pointerPosRef.current.active = false;
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const pt = toLogicalCoords(e);
    const bodies = bodiesRef.current;
    if (bodies.length === 0) return;

    // Prefer closest unseen reason inside tap radius, otherwise closest overall
    const unseen = bodies.filter((b) => !foundSetRef.current.has(b.reason.id));
    const pool = unseen.length > 0 ? unseen : bodies;

    let best = pool[0];
    let bestDist = Infinity;
    for (const candidate of pool) {
      const dist = Math.hypot(candidate.x - pt.x, candidate.y - pt.y);
      if (dist < bestDist) {
        bestDist = dist;
        best = candidate;
      }
    }

    if (best) {
      audioEngine.playSfx('pop');
      onPullRef.current(best.reason);
    }
  };

  return (
    <div className="flex flex-col items-center">
      <canvas
        ref={canvasRef}
        role="button"
        tabIndex={0}
        aria-label={REASONS_COPY.controls.tapJarHint}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const unseen = reasons.filter((r) => !foundSetRef.current.has(r.id));
            const pool = unseen.length > 0 ? unseen : reasons;
            const pick = pool[Math.floor(Math.random() * pool.length)];
            if (pick) onPullRef.current(pick);
          }
        }}
        className="h-[340px] w-[280px] cursor-pointer touch-manipulation select-none focus-visible:outline-2 focus-visible:outline-warm-gold sm:h-[390px] sm:w-[320px]"
      />
      <p className="mt-2 text-center text-xs text-ink-muted">
        {REASONS_COPY.controls.tapJarHint}
      </p>
    </div>
  );
}
