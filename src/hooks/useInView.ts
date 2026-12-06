import { type RefObject, useEffect, useRef, useState } from 'react';

export interface UseInViewOptions {
  once?: boolean;
  threshold?: number | number[];
  rootMargin?: string;
}

/**
 * Tracks whether a referenced element has entered the viewport via IntersectionObserver.
 */
export function useInView<T extends HTMLElement = HTMLDivElement>(
  options: UseInViewOptions = {},
): [RefObject<T | null>, boolean] {
  const { once = true, threshold = 0.15, rootMargin = '0px 0px -48px 0px' } = options;
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState<boolean>(
    () => typeof IntersectionObserver === 'undefined',
  );

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.unobserve(element);
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [once, threshold, rootMargin]);

  return [ref, inView];
}
