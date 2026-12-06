import { FINALE_COPY } from '@/content/finale';

function seededUnit(index: number, salt: number): number {
  const x = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Generates and downloads a print-resolution 1600x2000 "Written in the Stars" keepsake poster as PNG.
 */
export async function downloadKeepsakePoster(wishText: string): Promise<boolean> {
  if (typeof document === 'undefined') return false;

  if ('fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed cleanly with loaded fallbacks
    }
  }

  const width = 1600;
  const height = 2000;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  // 1. Deep nocturnal sky paper background
  const bg = ctx.createRadialGradient(800, 860, 120, 800, 950, 1300);
  bg.addColorStop(0, '#1D1442');
  bg.addColorStop(0.45, '#120B29');
  bg.addColorStop(1, '#070410');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle nebula glow accents
  const blueGlow = ctx.createRadialGradient(540, 680, 20, 540, 680, 440);
  blueGlow.addColorStop(0, 'rgba(125, 211, 252, 0.14)');
  blueGlow.addColorStop(1, 'rgba(125, 211, 252, 0)');
  ctx.fillStyle = blueGlow;
  ctx.fillRect(0, 0, width, height);

  const roseGlow = ctx.createRadialGradient(1040, 1020, 20, 1040, 1020, 460);
  roseGlow.addColorStop(0, 'rgba(232, 160, 168, 0.12)');
  roseGlow.addColorStop(1, 'rgba(232, 160, 168, 0)');
  ctx.fillStyle = roseGlow;
  ctx.fillRect(0, 0, width, height);

  // 2. Print framing borders
  ctx.strokeStyle = 'rgba(242, 200, 121, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(64, 64, width - 128, height - 128);

  ctx.strokeStyle = 'rgba(246, 227, 197, 0.2)';
  ctx.lineWidth = 1;
  ctx.strokeRect(84, 84, width - 168, height - 168);

  // 3. Top Header Typography
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F2C879';
  ctx.font = '500 22px "DM Sans", sans-serif';
  ctx.fillText(FINALE_COPY.poster.topOverline, width / 2, 185);

  ctx.fillStyle = '#FBF6EE';
  ctx.font = 'italic 600 84px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(FINALE_COPY.poster.title, width / 2, 275);

  ctx.fillStyle = 'rgba(221, 211, 232, 0.72)';
  ctx.font = '500 18px "DM Sans", sans-serif';
  ctx.fillText(FINALE_COPY.poster.subtitle, width / 2, 328);

  // 4. Celestial Star Map Disc
  const cx = width / 2;
  const cy = 910;
  const radius = 505;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  const discGrad = ctx.createRadialGradient(cx, cy - 60, 40, cx, cy, radius);
  discGrad.addColorStop(0, '#1B1948');
  discGrad.addColorStop(0.7, '#0D0820');
  discGrad.addColorStop(1, '#070412');
  ctx.fillStyle = discGrad;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  // Ecliptic & coordinate hairlines
  ctx.strokeStyle = 'rgba(246, 227, 197, 0.1)';
  ctx.lineWidth = 1.2;
  for (const r of [radius * 0.36, radius * 0.68, radius * 0.92]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx - radius, cy);
  ctx.lineTo(cx + radius, cy);
  ctx.moveTo(cx, cy - radius);
  ctx.lineTo(cx, cy + radius);
  ctx.stroke();

  // Deterministic seeded stars inside disc (keyed for 7 Dec 2026)
  for (let i = 0; i < 360; i += 1) {
    const angle = seededUnit(i, 1) * Math.PI * 2;
    const dist = Math.sqrt(seededUnit(i, 2)) * (radius - 24);
    const sx = cx + Math.cos(angle) * dist;
    const sy = cy + Math.sin(angle) * dist;
    const size = 0.9 + seededUnit(i, 3) * 2.5;
    const alpha = 0.35 + seededUnit(i, 4) * 0.65;
    const tintPick = seededUnit(i, 5);
    ctx.fillStyle =
      tintPick > 0.85
        ? `rgba(125, 211, 252, ${alpha})`
        : tintPick > 0.72
          ? `rgba(242, 200, 121, ${alpha})`
          : `rgba(251, 246, 238, ${alpha})`;
    ctx.beginPath();
    ctx.arc(sx, sy, size, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stylized Heart Constellation ("us") in the heart of the sky chart
  const heartPoints: ReadonlyArray<readonly [number, number]> = [
    [cx, cy - 34],
    [cx - 88, cy - 106],
    [cx - 178, cy - 58],
    [cx - 186, cy + 32],
    [cx - 102, cy + 128],
    [cx, cy + 206],
    [cx + 102, cy + 128],
    [cx + 186, cy + 32],
    [cx + 178, cy - 58],
    [cx + 88, cy - 106],
  ];

  ctx.strokeStyle = 'rgba(242, 200, 121, 0.85)';
  ctx.lineWidth = 2.4;
  ctx.shadowColor = 'rgba(242, 200, 121, 0.7)';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  heartPoints.forEach(([px, py], idx) => {
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.stroke();

  // Constellation node flares
  heartPoints.forEach(([px, py], idx) => {
    ctx.fillStyle = idx % 3 === 0 ? '#7DD3FC' : '#F2C879';
    ctx.beginPath();
    ctx.arc(px, py, idx === 0 || idx === 5 ? 6.5 : 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FBF6EE';
    ctx.beginPath();
    ctx.arc(px, py, 2.2, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();

  // Outer brass astrolabe ring & degree ticks
  ctx.strokeStyle = 'rgba(242, 200, 121, 0.78)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(246, 227, 197, 0.35)';
  ctx.lineWidth = 1.5;
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const inner = deg % 30 === 0 ? radius + 4 : radius + 8;
    const outer = deg % 30 === 0 ? radius + 22 : radius + 15;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * inner, cy + Math.sin(rad) * inner);
    ctx.lineTo(cx + Math.cos(rad) * outer, cy + Math.sin(rad) * outer);
    ctx.stroke();
  }

  // 5. Lower Legend & Wish Engraving
  ctx.fillStyle = '#7DD3FC';
  ctx.font = '500 20px "DM Sans", sans-serif';
  ctx.fillText(FINALE_COPY.poster.starChartLabel, width / 2, 1515);

  ctx.fillStyle = '#FBF6EE';
  ctx.font = '600 24px "DM Sans", sans-serif';
  ctx.fillText(FINALE_COPY.poster.coupleDateLine, width / 2, 1575);

  ctx.fillStyle = 'rgba(221, 211, 232, 0.78)';
  ctx.font = '500 18px "DM Sans", sans-serif';
  ctx.fillText(FINALE_COPY.poster.coordsLine, width / 2, 1630);

  const trimmedWish = wishText.trim();
  if (trimmedWish) {
    ctx.fillStyle = '#F2C879';
    ctx.font = '46px "Caveat", cursive';
    ctx.fillText(`“${trimmedWish.slice(0, 68)}”`, width / 2, 1730);
  } else {
    ctx.fillStyle = '#E8A0A8';
    ctx.font = '48px "Caveat", cursive';
    ctx.fillText('“I am going to marry you one day.”', width / 2, 1730);
  }

  ctx.fillStyle = 'rgba(246, 227, 197, 0.55)';
  ctx.font = '500 16px "DM Sans", sans-serif';
  ctx.fillText(FINALE_COPY.poster.footerLine, width / 2, 1865);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png'),
  );
  if (!blob) return false;

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = FINALE_COPY.poster.filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);

  return true;
}
