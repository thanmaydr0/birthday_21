import { useCallback, useEffect, useRef, useState } from 'react';
import { STORY_COPY, type StoryMemory } from '@/content/story';
import { audioEngine } from '@/lib/audio';
import { applyChapterMood } from '@/lib/mood';
import { ClosingTodayScene } from './ClosingTodayScene';
import { MemorySceneCard } from './MemorySceneCard';
import { SeededNightSky } from './SeededNightSky';
import { StoryProgressRail } from './StoryProgressRail';
import { StoryThreadOverlay } from './StoryThreadOverlay';

/**
 * Our Story (`/story`): scroll-driven timeline opening with a seeded night sky, memories along a drawn thread, and closing days counter.
 */
export default function StoryPage() {
  const timelineWrapperRef = useRef<HTMLDivElement | null>(null);
  const lastChimeAtRef = useRef<number>(0);
  const lastEraIdRef = useRef<string>('');
  const [activeTickId, setActiveTickId] = useState('story-opening');

  useEffect(() => {
    const openingEl = document.getElementById('story-opening');
    const closingEl = document.getElementById('story-closing');
    if (typeof IntersectionObserver === 'undefined') return;

    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveTickId(entry.target.id);
          }
        }
      },
      { threshold: 0.45 },
    );

    if (openingEl) obs.observe(openingEl);
    if (closingEl) obs.observe(closingEl);
    return () => {
      obs.disconnect();
    };
  }, []);

  const handleActivateEra = useCallback((memory: StoryMemory) => {
    setActiveTickId(`memory-${memory.id}`);
    applyChapterMood(memory.mood);

    if (lastEraIdRef.current !== memory.id) {
      lastEraIdRef.current = memory.id;
      const now = performance.now();
      if (now - lastChimeAtRef.current > 950) {
        lastChimeAtRef.current = now;
        audioEngine.playSfx('chime');
      }
    }
  }, []);

  const handleJumpToId = useCallback((elementId: string) => {
    const target = document.getElementById(elementId);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  const firstMemoryId = STORY_COPY.memories[0]
    ? `memory-${STORY_COPY.memories[0].id}`
    : 'story-closing';

  return (
    <main
      id="main-content"
      className="min-h-dvh-safe relative mx-auto w-full max-w-5xl px-4 pt-20 pb-32 sm:px-8 sm:pt-28 sm:pb-24"
    >
      <StoryProgressRail
        activeTickId={activeTickId}
        onJumpToId={handleJumpToId}
      />

      <SeededNightSky
        onScrollHintClick={() => handleJumpToId(firstMemoryId)}
      />

      <div ref={timelineWrapperRef} className="relative">
        <StoryThreadOverlay containerRef={timelineWrapperRef} />

        <div className="relative z-10 space-y-6 sm:space-y-12">
          {STORY_COPY.memories.map((memory, idx) => (
            <MemorySceneCard
              key={memory.id}
              memory={memory}
              index={idx}
              onActivateEra={handleActivateEra}
            />
          ))}
        </div>
      </div>

      <ClosingTodayScene />
    </main>
  );
}
