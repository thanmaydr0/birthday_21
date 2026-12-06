import { STORY_COPY } from '@/content/story';
import { audioEngine } from '@/lib/audio';
import { cn } from '@/lib/cn';

export interface StoryProgressRailProps {
  activeTickId: string;
  onJumpToId: (elementId: string) => void;
}

/**
 * Slim fixed right-side progress rail with tappable date/era ticks to jump between memories.
 */
export function StoryProgressRail({
  activeTickId,
  onJumpToId,
}: StoryProgressRailProps) {
  const ticks = [
    { id: 'story-opening', label: STORY_COPY.railOpeningLabel },
    ...STORY_COPY.memories.map((m) => ({
      id: `memory-${m.id}`,
      label: m.dateLabel,
    })),
    { id: 'story-closing', label: STORY_COPY.railClosingLabel },
  ];

  return (
    <nav
      aria-label={STORY_COPY.railAriaLabel}
      className="fixed top-1/2 right-1.5 z-20 flex -translate-y-1/2 flex-col items-end sm:right-4"
    >
      <div className="flex flex-col items-end rounded-full border border-champagne/12 bg-midnight/45 px-1 py-2 backdrop-blur-md">
        {ticks.map((tick) => {
          const isActive = activeTickId === tick.id;
          return (
            <button
              key={tick.id}
              type="button"
              aria-label={tick.label}
              aria-current={isActive ? 'step' : undefined}
              onClick={() => {
                audioEngine.playSfx('pop');
                onJumpToId(tick.id);
              }}
              className="group relative flex h-7 w-7 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-warm-gold sm:h-8 sm:w-8"
            >
              {/* Hover / Active Date Label Pill */}
              <span
                className={cn(
                  'pointer-events-none absolute right-8 hidden w-max rounded-full border border-champagne/20 bg-deep-plum/95 px-2.5 py-0.5 text-[10px] font-medium tracking-wider text-champagne uppercase shadow-md transition-all duration-200 sm:block',
                  isActive
                    ? 'translate-x-0 opacity-90'
                    : 'translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100',
                )}
              >
                {tick.label}
              </span>

              <span
                className={cn(
                  'block rounded-full transition-all duration-300',
                  isActive
                    ? 'h-2.5 w-2.5 bg-warm-gold shadow-[0_0_10px_rgba(242,200,121,0.95)]'
                    : 'h-1.5 w-1.5 bg-champagne/35 group-hover:scale-125 group-hover:bg-rose-gold',
                )}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
