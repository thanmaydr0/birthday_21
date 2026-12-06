import { useEffect, useState } from 'react';
import { GlassCard, Reveal, Sparkle, SplitText } from '@/components/ui';
import { SITE_CONFIG } from '@/content/config';
import { GATE_COPY } from '@/content/gate';

interface RemainingTime {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  unlocked: boolean;
}

function computeRemaining(targetMs: number): RemainingTime {
  const diff = Math.max(0, targetMs - Date.now());
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, unlocked: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, unlocked: false };
}

export interface CountdownGateProps {
  targetTimestampMs: number;
  onUnlocked: () => void;
}

/**
 * Live luminous countdown displayed before unlockAt when forceUnlock is false.
 */
export function CountdownGate({ targetTimestampMs, onUnlocked }: CountdownGateProps) {
  const [remaining, setRemaining] = useState<RemainingTime>(() =>
    computeRemaining(targetTimestampMs),
  );

  useEffect(() => {
    const tick = () => {
      const next = computeRemaining(targetTimestampMs);
      setRemaining(next);
      if (next.unlocked) {
        onUnlocked();
      }
    };
    const timer = window.setInterval(tick, 1000);
    return () => {
      window.clearInterval(timer);
    };
  }, [onUnlocked, targetTimestampMs]);

  const { countdown, addressedTo } = GATE_COPY;
  const units = [
    { label: countdown.units.days, value: remaining.days },
    { label: countdown.units.hours, value: remaining.hours },
    { label: countdown.units.minutes, value: remaining.minutes },
    { label: countdown.units.seconds, value: remaining.seconds },
  ];

  return (
    <div className="mx-auto w-full max-w-lg px-4 text-center">
      <Reveal direction="down">
        <p className="font-hand text-3xl text-rose-gold sm:text-4xl">
          {addressedTo}
        </p>
      </Reveal>

      <Reveal delay={0.12}>
        <GlassCard glow="gold" padding="lg" className="mt-5">
          <div className="mb-3 flex items-center justify-center gap-2 text-xs tracking-[0.22em] text-warm-gold uppercase">
            <Sparkle size="xs" tone="gold" />
            <span>{countdown.eyebrow}</span>
            <Sparkle size="xs" tone="blush" delaySeconds={0.7} />
          </div>

          <SplitText
            as="h1"
            text={countdown.heading}
            shimmer
            trigger="mount"
            className="font-display text-3xl font-semibold sm:text-5xl"
          />

          <div className="mt-7 grid grid-cols-4 gap-2.5 sm:gap-4">
            {units.map((unit) => (
              <div
                key={unit.label}
                className="rounded-2xl border border-champagne/20 bg-midnight/60 px-2 py-3.5 shadow-[inset_0_1px_0_rgba(246,227,197,0.14)]"
              >
                <span className="font-display block text-3xl font-semibold text-champagne tabular-nums sm:text-4xl">
                  {String(unit.value).padStart(2, '0')}
                </span>
                <span className="mt-1 block text-[10px] tracking-[0.18em] text-ink-muted uppercase sm:text-xs">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>

          <p className="mx-auto mt-6 max-w-sm text-sm leading-relaxed text-ink-secondary">
            {countdown.note}
          </p>
          <p className="mt-3 text-xs tracking-[0.2em] text-ink-muted uppercase">
            {SITE_CONFIG.birthdayDate}
          </p>
        </GlassCard>
      </Reveal>
    </div>
  );
}
