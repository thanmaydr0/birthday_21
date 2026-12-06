import { useEffect, useMemo, useRef } from 'react';
import { usePhotos } from '@/hooks';
import { useQuality } from '@/hooks/useQuality';

interface MosaicTile {
  gridX: number;
  gridY: number;
  scatterX: number;
  scatterY: number;
  photoIndex: number;
  fallbackColor: string;
  stagger: number;
  pulsePhase: number;
}

export interface PhotoMosaicHeartCanvasProps {
  /** Normalized progress within Act 2 (0..1) */
  progress: number;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Computes normalized heart-shaped mosaic grid cells populated by her curated photos.
 */
function buildHeartCells(cols: number, rows: number, photoCount: number, colors: readonly string[]): MosaicTile[] {
  const cells: MosaicTile[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      // Map cell center into mathematical heart space [-1.3, 1.3]
      const nx = ((col + 0.5) / cols) * 2.55 - 1.275;
      const ny = -(((row + 0.5) / rows) * 2.4 - 1.12);
      const eq = Math.pow(nx * nx + ny * ny - 1, 3) - nx * nx * ny * ny * ny;
      if (eq <= 0) {
        const idx = cells.length;
        const angle = (idx * 2.399963) % (Math.PI * 2);
        const radius = 0.6 + ((idx * 17) % 10) * 0.055;
        cells.push({
          gridX: (col + 0.5) / cols,
          gridY: (row + 0.5) / rows,
          scatterX: 0.5 + Math.cos(angle) * radius,
          scatterY: 0.5 + Math.sin(angle) * radius,
          photoIndex: photoCount > 0 ? idx % photoCount : 0,
          fallbackColor: colors[idx % Math.max(1, colors.length)] ?? '#F2C879',
          stagger: ((row * 3 + col * 5) % 23) / 48,
          pulsePhase: idx * 0.41,
        });
      }
    }
  }
  return cells;
}

/**
 * Dissolves curated photo stardust and crystallizes into a glowing heart photo mosaic on canvas.
 */
export function PhotoMosaicHeartCanvas({ progress }: PhotoMosaicHeartCanvasProps) {
  const photosApi = usePhotos();
  const { tier } = useQuality();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImagesRef = useRef<Array<HTMLImageElement | null>>([]);

  const photos = useMemo(() => photosApi.all().slice(0, 36), [photosApi]);

  const gridDims = useMemo(() => {
    if (tier === 'low') return { cols: 16, rows: 14 };
    if (tier === 'medium') return { cols: 20, rows: 18 };
    return { cols: 24, rows: 22 };
  }, [tier]);

  const tiles = useMemo(() => {
    const colors = photos.map((p) => p.dominantColor);
    return buildHeartCells(gridDims.cols, gridDims.rows, photos.length, colors);
  }, [gridDims.cols, gridDims.rows, photos]);

  // Preload 480w thumbnails once for silky 60fps canvas blitting
  useEffect(() => {
    let active = true;
    const imgs: Array<HTMLImageElement | null> = Array.from(
      { length: photos.length },
      () => null,
    );
    loadedImagesRef.current = imgs;

    photos.forEach((photo, idx) => {
      const chosen =
        photo.variants.find((v) => v.width >= 480) ?? photo.variants[0];
      if (!chosen) return;
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => {
        if (active) {
          imgs[idx] = image;
        }
      };
      image.src = chosen.src;
    });

    return () => {
      active = false;
    };
  }, [photos]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const width = Math.max(300, rect.width);
    const height = Math.max(280, rect.height);
    const dpr = Math.min(tier === 'low' ? 1 : 1.75, window.devicePixelRatio || 1);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const heartBox = Math.min(width * 0.84, height * 0.88);
    const offsetX = (width - heartBox) / 2;
    const offsetY = (height - heartBox) / 2;
    const tileW = (heartBox / gridDims.cols) * 0.92;
    const tileH = (heartBox / gridDims.rows) * 0.92;
    const nowSec = progress * 20;

    for (const tile of tiles) {
      const localT = easeOutCubic(
        Math.max(0, Math.min(1, (progress - tile.stagger * 0.45) / 0.52)),
      );
      const targetX = offsetX + tile.gridX * heartBox;
      const targetY = offsetY + tile.gridY * heartBox;
      const originX = tile.scatterX * width;
      const originY = tile.scatterY * height;

      const x = originX + (targetX - originX) * localT;
      const y = originY + (targetY - originY) * localT;
      const sizeMix = 0.25 + localT * 0.75;
      const drawW = Math.max(4, tileW * sizeMix);
      const drawH = Math.max(4, tileH * sizeMix);

      ctx.save();
      ctx.globalAlpha = 0.45 + localT * 0.55;

      const img = loadedImagesRef.current[tile.photoIndex];
      if (img && localT > 0.35) {
        ctx.beginPath();
        ctx.roundRect(x - drawW / 2, y - drawH / 2, drawW, drawH, 3);
        ctx.clip();
        ctx.drawImage(img, x - drawW / 2, y - drawH / 2, drawW, drawH);

        // Soft champagne-rose warmth unify pass so mosaic forms a luminous heart silhouette
        ctx.fillStyle = 'rgba(242, 200, 121, 0.14)';
        ctx.fillRect(x - drawW / 2, y - drawH / 2, drawW, drawH);
      } else {
        ctx.fillStyle = tile.fallbackColor;
        ctx.beginPath();
        ctx.arc(x, y, Math.max(2.2, drawW * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }

      // Gentle breathing glint once assembled
      if (localT >= 0.96) {
        const shimmer = Math.max(0, Math.sin(nowSec * 2.2 + tile.pulsePhase));
        if (shimmer > 0.9) {
          ctx.fillStyle = 'rgba(251, 246, 238, 0.55)';
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }
  }, [gridDims.cols, gridDims.rows, progress, tier, tiles]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="h-[340px] w-full sm:h-[430px]"
    />
  );
}
