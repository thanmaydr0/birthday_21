import { useEffect } from 'react';

export interface UseKeyboardOptions {
  enabled?: boolean;
  preventDefault?: boolean;
}

/**
 * Registers a keydown handler for one or more keys and cleans up automatically.
 */
export function useKeyboard(
  keys: string | readonly string[],
  handler: (event: KeyboardEvent) => void,
  options: UseKeyboardOptions = {},
): void {
  const { enabled = true, preventDefault = false } = options;

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;
    const keyList = Array.isArray(keys) ? keys : [keys];

    const onKeyDown = (event: KeyboardEvent) => {
      if (keyList.includes(event.key)) {
        if (preventDefault) event.preventDefault();
        handler(event);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [keys, handler, enabled, preventDefault]);
}
