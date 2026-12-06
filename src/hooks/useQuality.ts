import { useEffect } from 'react';
import {
  QUALITY_PRESETS,
  type QualityPreset,
  type QualityTier,
  useQualityStore,
} from '@/lib/quality';

export interface UseQualityResult extends QualityPreset {
  tier: QualityTier;
  forcedLow: boolean;
  webglSupported: boolean;
  fps: number;
  setTier: (tier: QualityTier) => void;
}

/**
 * Reads adaptive rendering quality tier and live FPS metrics.
 */
export function useQuality(): UseQualityResult {
  const tier = useQualityStore((s) => s.tier);
  const forcedLow = useQualityStore((s) => s.forcedLow);
  const webglSupported = useQualityStore((s) => s.webglSupported);
  const fps = useQualityStore((s) => s.fps);
  const setTier = useQualityStore((s) => s.setTier);
  const preset = QUALITY_PRESETS[tier];

  return {
    tier,
    forcedLow,
    webglSupported,
    fps,
    setTier,
    ...preset,
  };
}

/**
 * Mounts a single low-overhead requestAnimationFrame FPS monitor that steps quality down if frames drop.
 */
export function useQualityMonitor(): void {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof performance === 'undefined') return;

    let frameCount = 0;
    let windowStart = performance.now();
    let consecutiveLowWindows = 0;
    let rafId = 0;

    const tick = (now: number) => {
      frameCount += 1;
      const elapsed = now - windowStart;
      if (elapsed >= 1200) {
        const measuredFps = Math.round((frameCount * 1000) / elapsed);
        const store = useQualityStore.getState();
        store.setFps(Math.min(120, measuredFps));

        if (!document.hidden && measuredFps < 38 && store.tier !== 'low') {
          consecutiveLowWindows += 1;
          if (consecutiveLowWindows >= 2) {
            store.downgradeTier();
            consecutiveLowWindows = 0;
          }
        } else {
          consecutiveLowWindows = 0;
        }

        frameCount = 0;
        windowStart = now;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, []);
}
