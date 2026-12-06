import type { ChapterId } from '@/app/chapters';
import { useProgress } from '@/lib/progress';

export interface SecretDefinition {
  id: string;
  title: string;
  hint: string;
  points: number;
  chapterId?: ChapterId;
}

export interface SecretDiscoveryEvent {
  secret: SecretDefinition;
  firstTime: boolean;
  timestamp: number;
}

type SecretListener = (event: SecretDiscoveryEvent) => void;

const registry = new Map<string, SecretDefinition>();
const listeners = new Set<SecretListener>();

const DEFAULT_SECRETS: readonly SecretDefinition[] = [
  {
    id: 'lab-north-star',
    title: 'North Star Calibration',
    hint: 'Found inside the global cosmos lab.',
    points: 25,
  },
  {
    id: 'gate-blue-heart',
    title: 'Blue Heart Seal',
    hint: 'A secret tucked beside her favorite color.',
    points: 30,
    chapterId: 'gate',
  },
  {
    id: 'sky-constellation-wish',
    title: 'Twenty-First Wish',
    hint: 'Catch a shooting star or linger beneath the midnight sky.',
    points: 35,
    chapterId: 'home',
  },
  {
    id: 'home-us-star',
    title: 'The Star Named Us',
    hint: 'Seven taps on the little star beside your birthday wish.',
    points: 40,
    chapterId: 'home',
  },
  {
    id: 'story-margin-star',
    title: 'Margin Star',
    hint: 'A quiet little star tucked beside a handwritten timeline note.',
    points: 30,
    chapterId: 'story',
  },
  {
    id: 'gallery-ten-favorites',
    title: 'Ten Keepsakes',
    hint: 'Mark ten memories as favorites inside the gallery.',
    points: 45,
    chapterId: 'gallery',
  },
  {
    id: 'reasons-all-found',
    title: 'Every Heart in the Jar',
    hint: 'Uncover all thirty reasons inside the star jar.',
    points: 50,
    chapterId: 'reasons',
  },
  {
    id: 'letters-all-opened',
    title: 'Every Letter Read',
    hint: 'Open all unlocked "Open When" envelopes.',
    points: 40,
    chapterId: 'letters',
  },
  {
    id: 'cake-wish-made',
    title: 'Twenty-One Candles',
    hint: 'Blow out every candle and cut your birthday slice.',
    points: 45,
    chapterId: 'cake',
  },
  {
    id: 'games-arcade-star',
    title: 'Arcade Sweetheart',
    hint: 'Earn 150+ total love points across the starlight arcade.',
    points: 35,
    chapterId: 'games',
  },
  {
    id: 'future-horizon-keeper',
    title: 'Horizon Keeper',
    hint: 'Write one of your own dreams onto our shared night-sky wishlist.',
    points: 40,
    chapterId: 'future',
  },
  {
    id: 'finale-last-star',
    title: 'The Last Star',
    hint: 'Watch the final constellations align into one heart and wish for our next year.',
    points: 50,
    chapterId: 'finale',
  },
  {
    id: 'secret-door-found',
    title: 'Keeper of the Secret Sky',
    hint: 'Unlock the hidden constellation by tapping 7 times, typing your nickname, shaking, or collecting 3 chapter stars.',
    points: 60,
    chapterId: 'secret',
  },
];

for (const item of DEFAULT_SECRETS) {
  registry.set(item.id, item);
}

/**
 * Registers a typed easter-egg secret so chapters and the Secret page share one manifest.
 */
export function registerSecret(secret: SecretDefinition): void {
  registry.set(secret.id, secret);
}

/**
 * Returns all currently registered secrets.
 */
export function getAllSecrets(): readonly SecretDefinition[] {
  return Array.from(registry.values());
}

/**
 * Marks a secret discovered in progress storage and triggers celebration listeners.
 */
export function discoverSecret(id: string): SecretDiscoveryEvent | null {
  const secret = registry.get(id);
  if (!secret) return null;

  const firstTime = useProgress.getState().markSecretFound(secret.id, secret.points);
  const event: SecretDiscoveryEvent = {
    secret,
    firstTime,
    timestamp: Date.now(),
  };

  for (const listener of listeners) {
    listener(event);
  }
  return event;
}

/**
 * Subscribes to secret discovery events for micro-animations and toasts.
 */
export function subscribeSecretDiscoveries(listener: SecretListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
