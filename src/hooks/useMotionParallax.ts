import { useCallback, useEffect, useState } from 'react';
import { useCoarsePointer, useReducedMotion } from '@/hooks';

export interface ParallaxCoords {
  x: number;
  y: number;
}

const sharedParallax: ParallaxCoords = { x: 0, y: 0 };

/**
 * Shared mutable parallax state read inside 60fps canvas/WebGL loops without re-renders.
 */
export function getParallaxTarget(): ParallaxCoords {
  return sharedParallax;
}

type PermissionCapableOrientation = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

/**
 * Tracks desktop pointer parallax and optional mobile DeviceOrientation motion.
 */
export function useMotionParallax(): {
  gyroPermissionState: 'idle' | 'granted' | 'skipped' | 'unsupported';
  requestGyroPermission: () => Promise<void>;
} {
  const coarsePointer = useCoarsePointer();
  const reducedMotion = useReducedMotion();

  const [gyroPermissionState, setGyroPermissionState] = useState<
    'idle' | 'granted' | 'skipped' | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      return 'unsupported';
    }
    const ctor = window.DeviceOrientationEvent as PermissionCapableOrientation;
    return typeof ctor.requestPermission === 'function' ? 'idle' : 'granted';
  });

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      sharedParallax.x = 0;
      sharedParallax.y = 0;
      return;
    }

    const onPointerMove = (event: PointerEvent) => {
      if (coarsePointer) return;
      const nx = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      sharedParallax.x = Math.max(-1, Math.min(1, nx));
      sharedParallax.y = Math.max(-1, Math.min(1, -ny));
    };

    const onOrientation = (event: DeviceOrientationEvent) => {
      if (!coarsePointer || gyroPermissionState !== 'granted') return;
      if (event.gamma === null || event.beta === null) return;
      const nx = Math.max(-1, Math.min(1, event.gamma / 30));
      const ny = Math.max(-1, Math.min(1, (event.beta - 40) / 30));
      sharedParallax.x = nx;
      sharedParallax.y = -ny;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('deviceorientation', onOrientation, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('deviceorientation', onOrientation);
    };
  }, [coarsePointer, gyroPermissionState, reducedMotion]);

  const requestGyroPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setGyroPermissionState('unsupported');
      return;
    }
    const ctor = window.DeviceOrientationEvent as PermissionCapableOrientation;
    if (typeof ctor.requestPermission !== 'function') {
      setGyroPermissionState('granted');
      return;
    }
    try {
      const outcome = await ctor.requestPermission();
      setGyroPermissionState(outcome === 'granted' ? 'granted' : 'skipped');
    } catch {
      setGyroPermissionState('skipped');
    }
  }, []);

  return { gyroPermissionState, requestGyroPermission };
}
