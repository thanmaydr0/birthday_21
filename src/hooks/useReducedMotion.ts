import { useMediaQuery } from './useMediaQuery';

/**
 * Returns true when the user prefers reduced motion in OS or browser settings.
 */
export function useReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)', false);
}
