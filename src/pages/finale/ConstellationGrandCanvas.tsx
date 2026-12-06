import { useEffect, useMemo, useRef } from 'react';
import { getChapters } from '@/app/chapters';
import { useQuality } from '@/hooks/useQuality';
import { useProgress } from '@/lib/progress';

export interface ConstellationGrandCanvasProps {
  /** Normalized progress within Act 1 (0..1) */
  progress: number;
}

/**
 * Lights up every chapter constellation around a sky arc and weaves them into one grand heart map.
 */
export function ConstellationGrandCanvas({ progress }: ConstellationGrandCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { tier } = useQuality();
  const visitedChapters = useProgress((s) => s.visitedChapters);

  const skyChapters = useMemo(() => {
    const all = getChapters().filter((c) => c.id !== 'finale');
    // Order so visited chapters glow earliest while still awakening the entire sky
    return [...all].sort((a, b) => {
      const aVisited = visitedChapters.includes(a.id) ? 0 : 1;
      const bVisited = visitedChapters.includes(b.id) ? 0 : 1;
      if (aVisited !== bVisited) return aVisited - bVisited;
      return a.order - b.order;
    });
  }, [visitedChapters]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const width = Math.max(300, rect.width);
    const height = Math.max(260, rect.height);
    const dpr = Math.min(tier === 'low' ? 1 : 1.75, window.devicePixelRatio || 1);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const rx = Math.min(width * 0.37, 290);
    const ry = Math.min(height * 0.35, 190);
    const count = Math.max(1, skyChapters.length);

    const centers = skyChapters.map((chapter, idx) => {
      const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
      return {
        chapter,
        x: cx + Math.cos(angle) * rx,
        y: cy + Math.sin(angle) * ry,
        isVisited: visitedChapters.includes(chapter.id),
      };
    });

    // Global bridge lines connecting every chapter cluster into a grand sky ring + spokes
    centers.forEach((node, idx) => {
      const nextNode = centers[(idx + 1) % centers.length];
      if (!nextNode) return;
      const localReveal = Math.max(
        0,
        Math.min(1, (progress - (idx / count) * 0.65) / 0.28),
      );
      if (localReveal <= 0) return;

      ctx.save();
      ctx.strokeStyle = `rgba(242, 200, 121, ${0.42 * localReveal})`;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(node.x, node.y);
      ctx.lineTo(
        node.x + (nextNode.x - node.x) * localReveal,
        node.y + (nextNode.y - node.y) * localReveal,
      );
      ctx.stroke();

      // Golden thread inward to the shared "Us" heart center in the final 35% of Act 1
      const bridgeToHeart = Math.max(0, Math.min(1, (progress - 0.6) / 0.35));
      if (bridgeToHeart > 0) {
        ctx.setLineDash([]);
        ctx.strokeStyle = `rgba(125, 211, 252, ${0.34 * bridgeToHeart})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.lineTo(
          node.x + (cx - node.x) * bridgeToHeart,
          node.y + (cy - node.y) * bridgeToHeart,
        );
        ctx.stroke();
      }
      ctx.restore();
    });

    // Render each individual chapter mini-constellation
    centers.forEach((node, idx) => {
      const reveal = Math.max(
        0,
        Math.min(1, (progress - (idx / count) * 0.6) / 0.25),
      );
      if (reveal <= 0) return;

      const boxSize = Math.min(54, Math.max(36, width * 0.08));
      const half = boxSize / 2;
      const accent = node.isVisited ? '#F2C879' : '#7DD3FC';

      ctx.save();
      ctx.globalAlpha = reveal;

      // Subtle ambient aura
      const aura = ctx.createRadialGradient(node.x, node.y, 2, node.x, node.y, boxSize);
      aura.addColorStop(0, node.isVisited ? 'rgba(242, 200, 121, 0.26)' : 'rgba(125, 211, 252, 0.2)');
      aura.addColorStop(1, 'rgba(10, 6, 20, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(node.x, node.y, boxSize, 0, Math.PI * 2);
      ctx.fill();

      // Edges
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.3;
      for (const [fromIdx, toIdx] of node.chapter.constellation.edges) {
        const a = node.chapter.constellation.stars[fromIdx];
        const b = node.chapter.constellation.stars[toIdx];
        if (!a || !b) continue;
        ctx.beginPath();
        ctx.moveTo(node.x - half + (a.x / 100) * boxSize, node.y - half + (a.y / 100) * boxSize);
        ctx.lineTo(node.x - half + (b.x / 100) * boxSize, node.y - half + (b.y / 100) * boxSize);
        ctx.stroke();
      }

      // Stars
      for (const star of node.chapter.constellation.stars) {
        const sx = node.x - half + (star.x / 100) * boxSize;
        const sy = node.y - half + (star.y / 100) * boxSize;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(sx, sy, (star.size ?? 2.3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Chapter label
      ctx.font = '500 11px "DM Sans", sans-serif';
      ctx.fillStyle = '#F6E3C5';
      ctx.textAlign = 'center';
      ctx.fillText(node.chapter.title, node.x, node.y + half + 15);
      ctx.restore();
    });

    // Central awakening Heart Constellation when threads converge
    const heartFade = Math.max(0, Math.min(1, (progress - 0.65) / 0.35));
    if (heartFade > 0) {
      ctx.save();
      ctx.globalAlpha = heartFade;
      const scale = Math.min(width, height) * 0.0022;
      const heartPts: ReadonlyArray<readonly [number, number]> = [
        [0, -14],
        [-28, -38],
        [-58, -16],
        [-52, 22],
        [0, 62],
        [52, 22],
        [58, -16],
        [28, -38],
      ];
      ctx.strokeStyle = '#FF5FA2';
      ctx.lineWidth = 2.2;
      ctx.shadowColor = 'rgba(255, 95, 162, 0.7)';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      heartPts.forEach(([px, py], i) => {
        const gx = cx + px * scale * 2.2;
        const gy = cy + py * scale * 2.2;
        if (i === 0) ctx.moveTo(gx, gy);
        else ctx.lineTo(gx, gy);
      });
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
  }, [progress, skyChapters, tier, visitedChapters]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="h-[340px] w-full sm:h-[430px]"
    />
  );
}
