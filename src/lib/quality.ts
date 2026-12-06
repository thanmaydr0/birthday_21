import { create } from 'zustand';
import { SITE_CONFIG } from '@/content/config';

export type QualityTier = 'low' | 'medium' | 'high';

export interface QualityPreset {
  dprCap: number;
  starCount: number;
  dustCount: number;
  enableBloom: boolean;
  enableShootingStars: boolean;
  enableCursorTrail: boolean;
}

export const QUALITY_PRESETS: Record<QualityTier, QualityPreset> = {
  low: {
    dprCap: 1,
    starCount: 380,
    dustCount: 28,
    enableBloom: false,
    enableShootingStars: false,
    enableCursorTrail: false,
  },
  medium: {
    dprCap: 1.5,
    starCount: 900,
    dustCount: 70,
    enableBloom: false,
    enableShootingStars: true,
    enableCursorTrail: true,
  },
  high: {
    dprCap: 2,
    starCount: 1550,
    dustCount: 130,
    enableBloom: SITE_CONFIG.features.enableBloomPostprocessing,
    enableShootingStars: true,
    enableCursorTrail: true,
  },
};

function hasLowFxFlag(): boolean {
  if (typeof window === 'undefined') return false;
  const searchParams = new URLSearchParams(window.location.search);
  if (searchParams.has('lowfx')) return true;
  const hashQuery = window.location.hash.split('?')[1];
  if (hashQuery && new URLSearchParams(hashQuery).has('lowfx')) return true;
  return false;
}

export function checkWebGLSupport(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      'WebGLRenderingContext' in window &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

function detectInitialTier(): QualityTier {
  if (typeof window === 'undefined') return 'medium';
  if (hasLowFxFlag()) return 'low';
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return 'low';
  }

  const cores = navigator.hardwareConcurrency || 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const screenArea = window.innerWidth * window.innerHeight;
  const isSmallMobile = window.innerWidth <= 480;

  if (cores <= 2 || memory <= 2) return 'low';
  if (cores <= 4 || memory <= 4 || isSmallMobile || screenArea < 500_000) {
    return 'medium';
  }
  return 'high';
}

interface QualityStoreState {
  tier: QualityTier;
  forcedLow: boolean;
  webglSupported: boolean;
  fps: number;
  setTier: (tier: QualityTier) => void;
  downgradeTier: () => void;
  setFps: (fps: number) => void;
}

const initialForcedLow = hasLowFxFlag();
const initialTier: QualityTier = initialForcedLow ? 'low' : detectInitialTier();

export const useQualityStore = create<QualityStoreState>((set, get) => ({
  tier: initialTier,
  forcedLow: initialForcedLow,
  webglSupported: checkWebGLSupport(),
  fps: 60,
  setTier: (tier) => set({ tier: get().forcedLow ? 'low' : tier }),
  downgradeTier: () => {
    const current = get().tier;
    if (current === 'high') set({ tier: 'medium' });
    else if (current === 'medium') set({ tier: 'low' });
  },
  setFps: (fps) => set({ fps }),
}));
