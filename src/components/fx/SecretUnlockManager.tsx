import { useCallback, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui';
import { SITE_CONFIG } from '@/content/config';
import { SECRET_COPY } from '@/content/secret';
import { useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';
import { launchConfettiCannons } from '@/lib/celebration';
import { useProgress } from '@/lib/progress';
import { discoverSecret, getAllSecrets, subscribeSecretDiscoveries } from '@/lib/secrets';

const NICKNAME_TRIGGERS = [
  SITE_CONFIG.herNickname.toLowerCase(),
  SITE_CONFIG.herName.toLowerCase(),
  SITE_CONFIG.herPlayfulName.toLowerCase(),
].filter((w) => w.length >= 3);

/**
 * Listens globally for desktop nickname typing, mobile triple-shake, or 3 chapter secrets
 * to unlock the hidden Secret chapter seamlessly from anywhere in the app.
 */
export function SecretUnlockManager() {
  const navigate = useNavigate();
  const location = useLocation();
  const reducedMotion = useReducedMotion();
  const { pushToast } = useToast();

  const keyBufferRef = useRef('');
  const shakeTimesRef = useRef<number[]>([]);
  const lastShakeAtRef = useRef(0);

  const triggerUnlock = useCallback(
    (reason: string, shouldNavigate: boolean) => {
      const firstUnlock = useProgress.getState().unlockSecretRoom(reason);
      discoverSecret('secret-door-found');

      if (firstUnlock) {
        audioEngine.start();
        audioEngine.playSfx('sparkle');
        launchConfettiCannons(reducedMotion);
        pushToast({
          title: SECRET_COPY.unlockedToastTitle,
          description: SECRET_COPY.unlockedToastBody,
          tone: 'star',
          durationMs: 5200,
        });
      }

      if (shouldNavigate && location.pathname !== '/secret') {
        window.setTimeout(() => {
          void navigate('/secret');
        }, 420);
      }
    },
    [location.pathname, navigate, pushToast, reducedMotion],
  );

  // 1. Desktop keyboard listener: typing "potato", "neha", or "dumbass" anywhere outside inputs
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        (target instanceof HTMLElement && target.isContentEditable)
      ) {
        return;
      }

      if (event.key.length !== 1) return;
      keyBufferRef.current = `${keyBufferRef.current}${event.key.toLowerCase()}`.slice(-18);

      const matched = NICKNAME_TRIGGERS.find((word) =>
        keyBufferRef.current.endsWith(word),
      );
      if (matched) {
        keyBufferRef.current = '';
        triggerUnlock(`whispering "${matched}"`, true);
      }
    };

    window.addEventListener('keydown', onKeyDown, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [triggerUnlock]);

  // 2. Mobile DeviceMotion listener: 3 shakes within 4.5s
  useEffect(() => {
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) return;

    const onDeviceMotion = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity ?? event.acceleration;
      if (!acc) return;
      const x = acc.x ?? 0;
      const y = acc.y ?? 0;
      const z = acc.z ?? 0;
      const mag = Math.sqrt(x * x + y * y + z * z);

      // Subtract baseline 1g gravity when using accelerationIncludingGravity
      const threshold = event.acceleration ? 15 : 24;
      if (mag < threshold) return;

      const now = performance.now();
      if (now - lastShakeAtRef.current < 320) return;
      lastShakeAtRef.current = now;

      const recent = shakeTimesRef.current.filter((t) => now - t < 4500);
      recent.push(now);
      shakeTimesRef.current = recent;

      if (recent.length >= 3) {
        shakeTimesRef.current = [];
        triggerUnlock('shaking the stars 3 times', true);
      }
    };

    window.addEventListener('devicemotion', onDeviceMotion, { passive: true });
    return () => {
      window.removeEventListener('devicemotion', onDeviceMotion);
    };
  }, [triggerUnlock]);

  // 3. Three different chapter secrets listener
  useEffect(() => {
    const checkChapterCount = () => {
      const found = useProgress.getState().foundSecrets;
      const byId = new Map(getAllSecrets().map((s) => [s.id, s]));
      const chapters = new Set<string>();
      for (const id of found) {
        const def = byId.get(id);
        if (def?.chapterId && def.chapterId !== 'secret') {
          chapters.add(def.chapterId);
        }
      }
      if (chapters.size >= 3) {
        triggerUnlock('finding hidden stars in 3 chapters', false);
      }
    };

    checkChapterCount();
    const unsub = subscribeSecretDiscoveries(() => {
      checkChapterCount();
    });
    return unsub;
  }, [triggerUnlock]);

  return null;
}
