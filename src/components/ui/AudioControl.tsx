import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { UNIVERSE_COPY } from '@/content/universe';
import { useReducedMotion } from '@/hooks';
import { audioEngine, useAudio } from '@/lib/audio';
import { cn } from '@/lib/cn';
import { Tooltip } from './Tooltip';

export interface AudioControlProps {
  compact?: boolean;
  className?: string;
}

const IDLE_LEVELS = [0.22, 0.36, 0.28, 0.18] as const;

/**
 * Floating audio pill with live WebAudio frequency visualizer bars and mute toggle.
 */
export function AudioControl({ compact = false, className }: AudioControlProps) {
  const { started, muted, ducked, trackTitle, hasCustomAudio, toggleMute } =
    useAudio();
  const reducedMotion = useReducedMotion();
  const [levels, setLevels] = useState<readonly number[]>(IDLE_LEVELS);

  useEffect(() => {
    if (reducedMotion || !started || muted) {
      return;
    }

    let rafId = 0;
    let lastSample = 0;

    const tick = (now: number) => {
      if (now - lastSample >= 75) {
        lastSample = now;
        setLevels(audioEngine.sampleLevels(4));
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [muted, reducedMotion, started]);

  const activeLevels = reducedMotion || !started || muted ? IDLE_LEVELS : levels;
  const isPlaying = started && !muted;
  const label = !started
    ? UNIVERSE_COPY.audio.playLabel
    : muted
      ? UNIVERSE_COPY.audio.unmuteLabel
      : UNIVERSE_COPY.audio.muteLabel;

  const displayTitle = hasCustomAudio
    ? trackTitle
    : UNIVERSE_COPY.audio.ambientTitle;
  const tooltipText = ducked
    ? `${displayTitle} · ${UNIVERSE_COPY.audio.duckedLabel}`
    : displayTitle;

  return (
    <Tooltip content={tooltipText} placement="bottom">
      <button
        type="button"
        aria-label={label}
        aria-pressed={isPlaying}
        onClick={() => {
          toggleMute();
          audioEngine.playSfx('pop');
        }}
        className={cn(
          'inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-champagne/20',
          'bg-deep-plum/65 px-3 py-1.5 text-xs font-medium text-champagne backdrop-blur-xl',
          'shadow-[inset_0_1px_0_rgba(246,227,197,0.18)] transition-colors duration-fast ease-luxe',
          'hover:border-warm-gold/45 hover:text-warm-gold',
          compact ? 'h-9 px-2.5' : 'h-10 px-3.5',
          className,
        )}
      >
        {/* Live equalizer bars */}
        <span
          aria-hidden="true"
          className="flex h-3.5 items-end gap-[2.5px]"
        >
          {activeLevels.map((level, idx) => (
            <span
              key={idx}
              style={{
                height: `${Math.round(Math.max(20, Math.min(100, level * 100)))}%`,
              }}
              className={cn(
                'w-[2.5px] rounded-full transition-[height] duration-150 ease-out',
                isPlaying ? 'bg-warm-gold' : 'bg-ink-muted/60',
              )}
            />
          ))}
        </span>

        {!compact ? (
          <span className="hidden max-w-28 truncate text-xs sm:inline">
            {displayTitle}
          </span>
        ) : null}

        {isPlaying ? (
          <Volume2 className="h-3.5 w-3.5 shrink-0 text-warm-gold" />
        ) : (
          <VolumeX className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
        )}
      </button>
    </Tooltip>
  );
}
