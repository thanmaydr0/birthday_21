import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { GlassCard, IconButton, Sparkle } from '@/components/ui';
import { LETTERS_COPY } from '@/content/letter';
import { GENERATED_AUDIO } from '@/content/media.generated';
import { useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';
import { cn } from '@/lib/cn';

const WAVE_HEIGHTS = [
  32, 56, 44, 82, 65, 92, 50, 74, 88, 42, 68, 95, 58, 76, 46, 84, 62, 72, 48, 60, 38, 54, 40, 30,
] as const;

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Voice message player shown when a voice/audio track exists in public/audio/, automatically ducking background music.
 */
export function VoiceNotePlayer() {
  const reducedMotion = useReducedMotion();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const voiceTrack =
    GENERATED_AUDIO.find((t) =>
      /voice|message|note|letter/i.test(t.title) || t.src.toLowerCase().includes('voice'),
    ) ?? GENERATED_AUDIO[0];

  useEffect(() => {
    return () => {
      audioEngine.setDucking(false);
    };
  }, []);

  if (!voiceTrack) return null;

  const progressRatio = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
      audioEngine.setDucking(false);
    } else {
      audioEngine.start();
      audioEngine.setDucking(true);
      void el.play().then(() => setPlaying(true)).catch(() => {
        audioEngine.setDucking(false);
      });
    }
  };

  return (
    <GlassCard glow="gold" padding="md" className="mx-auto my-8 max-w-xl">
      <audio
        ref={audioRef}
        src={voiceTrack.src}
        preload="metadata"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => {
          setPlaying(false);
          setCurrentTime(0);
          audioEngine.setDucking(false);
        }}
      />

      <div className="flex items-center gap-4">
        <IconButton
          icon={playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
          label={playing ? LETTERS_COPY.voiceNote.pauseLabel : LETTERS_COPY.voiceNote.playLabel}
          variant="glow"
          onClick={togglePlay}
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[10px] tracking-[0.2em] text-warm-gold uppercase">
            <Sparkle size="xs" tone="gold" />
            <span>{LETTERS_COPY.voiceNote.eyebrow}</span>
          </div>
          <p className="font-display mt-0.5 truncate text-lg font-semibold text-champagne">
            {LETTERS_COPY.voiceNote.title}
          </p>

          {/* Waveform Bars */}
          <div
            aria-hidden="true"
            className="mt-2.5 flex h-7 items-center gap-1"
          >
            {WAVE_HEIGHTS.map((height, idx) => {
              const barRatio = idx / WAVE_HEIGHTS.length;
              const isPast = barRatio <= progressRatio;
              return (
                <span
                  key={idx}
                  style={{
                    height: `${height}%`,
                    transition: reducedMotion ? 'none' : 'background-color 180ms ease',
                  }}
                  className={cn(
                    'flex-1 rounded-full',
                    isPast
                      ? 'bg-warm-gold'
                      : playing
                        ? 'bg-rose-gold/45'
                        : 'bg-champagne/20',
                  )}
                />
              );
            })}
          </div>
        </div>

        <span className="font-mono text-xs text-ink-muted tabular-nums">
          {formatClock(currentTime)} / {formatClock(duration)}
        </span>
      </div>
    </GlassCard>
  );
}
