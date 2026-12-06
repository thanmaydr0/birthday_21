import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { type RefObject, useEffect, useRef } from 'react';
import { STORY_COPY } from '@/content/story';
import { useReducedMotion } from '@/hooks';

gsap.registerPlugin(ScrollTrigger);

export interface StoryThreadOverlayProps {
  containerRef: RefObject<HTMLDivElement | null>;
}

const THREAD_PATH =
  'M 60 0 C 92 120, 28 240, 60 360 C 92 480, 28 600, 60 720 C 92 840, 28 930, 60 1000';

/**
 * Glowing vertical golden SVG thread that draws down the timeline with a traveling "us" star marker.
 */
export function StoryThreadOverlay({ containerRef }: StoryThreadOverlayProps) {
  const pathRef = useRef<SVGPathElement | null>(null);
  const markerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    const pathEl = pathRef.current;
    const markerEl = markerRef.current;
    if (!container || !pathEl || !markerEl) return;

    const totalLen = pathEl.getTotalLength();
    pathEl.style.strokeDasharray = String(totalLen);

    if (reducedMotion) {
      pathEl.style.strokeDashoffset = '0';
      markerEl.style.opacity = '0.9';
      return;
    }

    pathEl.style.strokeDashoffset = String(totalLen);

    const updateProgress = (progress: number) => {
      const clamped = Math.max(0, Math.min(1, progress));
      pathEl.style.strokeDashoffset = String(totalLen * (1 - clamped));

      const pt = pathEl.getPointAtLength(clamped * totalLen);
      const xPct = (pt.x / 120) * 100;
      markerEl.style.left = `${xPct}%`;
      markerEl.style.top = `${clamped * 100}%`;
    };

    updateProgress(0);

    const trigger = ScrollTrigger.create({
      trigger: container,
      start: 'top 55%',
      end: 'bottom 65%',
      scrub: true,
      onUpdate: (self) => {
        updateProgress(self.progress);
      },
    });

    return () => {
      trigger.kill();
    };
  }, [containerRef, reducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-0 z-0 w-9 md:left-1/2 md:w-28 md:-translate-x-1/2"
    >
      <svg
        viewBox="0 0 120 1000"
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id="storyThreadGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.65" />
            <stop offset="45%" stopColor="#F2C879" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#E8A0A8" stopOpacity="0.75" />
          </linearGradient>
        </defs>

        {/* Faint guide curve */}
        <path
          d={THREAD_PATH}
          fill="none"
          stroke="rgba(246, 227, 197, 0.1)"
          strokeWidth="1.5"
        />

        {/* Animated drawn luminous thread */}
        <path
          ref={pathRef}
          d={THREAD_PATH}
          fill="none"
          stroke="url(#storyThreadGrad)"
          strokeWidth="2.4"
          strokeLinecap="round"
          style={{
            filter: 'drop-shadow(0 0 8px rgba(242, 200, 121, 0.65))',
          }}
        />
      </svg>

      {/* Traveling "us" marker */}
      <div
        ref={markerRef}
        style={{ left: '50%', top: '0%' }}
        className="absolute -translate-x-1/2 -translate-y-1/2 will-change-[top,left]"
      >
        <div className="flex items-center gap-1 rounded-full border border-warm-gold/60 bg-midnight/90 px-2 py-0.5 shadow-glow-gold">
          <span className="h-2 w-2 rounded-full bg-warm-gold" />
          <span className="font-hand text-xs leading-none text-champagne">
            {STORY_COPY.threadMarkerLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
