import { useMediaQuery } from './useMediaQuery';

/**
 * Detects touch / coarse pointer devices to disable desktop-only hover effects.
 */
export function useCoarsePointer(): boolean {
  return useMediaQuery('(pointer: coarse)', false);
}
