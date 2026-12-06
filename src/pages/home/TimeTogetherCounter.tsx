import { useEffect, useState } from 'react';
import { GlassCard, Sparkle } from '@/components/ui';
import { SITE_CONFIG } from '@/content/config';
import { HOME_COPY } from '@/content/home';

interface ElapsedParts {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calculateCalendarElapsed(startIso: string, now: Date): ElapsedParts {
  const start = new Date(`${startIso}T00:00:00`);
  if (Number.isNaN(start.getTime()) || now <= start) {
    return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  let days = now.getDate() - start.getDate();
  let hours = now.getHours() - start.getHours();
  let minutes = now.getMinutes() - start.getMinutes();
  let seconds = now.getSeconds() - start.getSeconds();

  if (seconds < 0) {
    seconds += 60;
    minutes -= 1;
  }
  if (minutes < 0) {
    minutes += 60;
    hours -= 1;
  }
  if (hours < 0) {
    hours += 24;
    days -= 1;
  }
  if (days < 0) {
    const prevMonthLastDay = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    days += prevMonthLastDay;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  return {
    years: Math.max(0, years),
    months: Math.max(0, months),
    days: Math.max(0, days),
    hours: Math.max(0, hours),
    minutes: Math.max(0, minutes),
    seconds: Math.max(0, seconds),
  };
}

/**
 * Live ticking elapsed counter showing years, months, days, hours, minutes, and seconds since startDate.
 */
export function TimeTogetherCounter() {
  const [elapsed, setElapsed] = useState<ElapsedParts>(() =>
    calculateCalendarElapsed(SITE_CONFIG.startDate, new Date()),
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsed(calculateCalendarElapsed(SITE_CONFIG.startDate, new Date()));
    }, 1000);
    return () => {
      window.clearInterval(timer);
    };
  }, []);

  const { timeTogether } = HOME_COPY;
  const cells = [
    { label: timeTogether.units.years, value: elapsed.years },
    { label: timeTogether.units.months, value: elapsed.months },
    { label: timeTogether.units.days, value: elapsed.days },
    { label: timeTogether.units.hours, value: elapsed.hours },
    { label: timeTogether.units.minutes, value: elapsed.minutes },
    { label: timeTogether.units.seconds, value: elapsed.seconds },
  ];

  return (
    <GlassCard padding="md" className="mx-auto w-full max-w-3xl text-center">
      <div className="mb-3 flex items-center justify-center gap-2 text-xs tracking-[0.2em] text-warm-gold uppercase">
        <Sparkle size="xs" tone="gold" />
        <span>{timeTogether.eyebrow}</span>
        <Sparkle size="xs" tone="blush" delaySeconds={0.9} />
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3">
        {cells.map((cell) => (
          <div
            key={cell.label}
            className="rounded-2xl border border-champagne/15 bg-midnight/50 px-2 py-3 shadow-[inset_0_1px_0_rgba(246,227,197,0.12)]"
          >
            <span className="font-display block text-2xl font-semibold text-champagne tabular-nums sm:text-3xl">
              {String(cell.value).padStart(2, '0')}
            </span>
            <span className="mt-1 block text-[10px] tracking-[0.18em] text-ink-muted uppercase">
              {cell.label}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-3.5 text-xs text-ink-muted">
        {timeTogether.sincePrefix} {SITE_CONFIG.startDate}
      </p>
    </GlassCard>
  );
}
