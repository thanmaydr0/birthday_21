import {
  Camera,
  Compass,
  Gamepad2,
  Heart,
  Lock,
  Mail,
  Map as MapIcon,
  Plane,
  ScrollText,
  Sparkles,
  Star,
} from 'lucide-react';
import { type ComponentType, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  type ChapterDefinition,
  type ChapterIconName,
  getChapters,
} from '@/app/chapters';
import { SITE_CONFIG } from '@/content/config';
import { UNIVERSE_COPY } from '@/content/universe';
import { audioEngine } from '@/lib/audio';
import { cn } from '@/lib/cn';
import { useProgress } from '@/lib/progress';
import { AudioControl } from './AudioControl';
import { ConstellationMap } from './ConstellationMap';
import { ProgressRing } from './ProgressRing';
import { Sparkle } from './Sparkle';

const ICON_MAP: Record<ChapterIconName, ComponentType<{ className?: string }>> = {
  mail: Mail,
  sparkles: Sparkles,
  compass: Compass,
  camera: Camera,
  heart: Heart,
  scroll: ScrollText,
  cake: Sparkles,
  gamepad: Gamepad2,
  plane: Plane,
  star: Star,
  lock: Lock,
};

export interface NavigationProps {
  /** Optional chapter override (used in dev /__lab to showcase map with sample chapters) */
  chaptersOverride?: readonly ChapterDefinition[];
}

/**
 * Responsive persistent navigation: desktop minimal top bar + mobile glass bottom dock + sky chart modal.
 */
export function Navigation({ chaptersOverride }: NavigationProps) {
  const [mapOpen, setMapOpen] = useState(false);
  const location = useLocation();
  const visitedChapters = useProgress((s) => s.visitedChapters);

  const chapters = useMemo(
    () => chaptersOverride ?? getChapters(),
    [chaptersOverride],
  );

  if (location.pathname === '/' && !chaptersOverride) {
    return null;
  }

  const visitedCount = chapters.filter((c) => visitedChapters.includes(c.id)).length;
  const progressPercent =
    chapters.length > 0 ? Math.round((visitedCount / chapters.length) * 100) : 0;

  const mobileDockChapters = chapters.slice(0, 4);
  const homeRoute = chapters[0]?.route ?? '/';

  return (
    <>
      {/* Desktop Top Floating Bar */}
      <nav
        aria-label={UNIVERSE_COPY.navigation.brandLabel}
        className="pointer-events-none fixed inset-x-0 top-[calc(0.85rem+var(--safe-top))] z-30 hidden justify-center px-6 md:flex"
      >
        <div className="pointer-events-auto flex w-full max-w-6xl items-center justify-between gap-4 rounded-full border border-champagne/18 bg-deep-plum/58 px-5 py-2 shadow-glass backdrop-blur-xl">
          <Link
            to={homeRoute}
            onClick={() => audioEngine.playSfx('pop')}
            className="flex items-center gap-2 text-champagne transition-colors hover:text-warm-gold"
          >
            <Sparkle size="sm" tone="gold" />
            <span className="font-display text-lg font-semibold tracking-wide">
              {SITE_CONFIG.title}
            </span>
          </Link>

          <div className="flex items-center gap-3">
            {chapters.length > 0 ? (
              <div
                className="flex items-center gap-2 rounded-full border border-champagne/15 bg-midnight/45 px-3 py-1"
                title={UNIVERSE_COPY.navigation.chaptersVisitedLabel}
              >
                <ProgressRing
                  value={progressPercent}
                  size={26}
                  strokeWidth={3}
                  showValue={false}
                  label={UNIVERSE_COPY.navigation.chaptersVisitedLabel}
                />
                <span className="text-xs font-medium text-ink-secondary">
                  {visitedCount}/{chapters.length}
                </span>
              </div>
            ) : null}

            <AudioControl />

            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('chime');
                setMapOpen(true);
              }}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-warm-gold/35 bg-warm-gold/15 px-4 text-xs font-semibold tracking-wider text-warm-gold uppercase transition-all duration-fast ease-luxe hover:bg-warm-gold/25"
            >
              <MapIcon className="h-3.5 w-3.5" />
              <span>{UNIVERSE_COPY.navigation.mapButtonLabel}</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Audio Floating Pill (top-right, clean away from bottom dock) */}
      <div className="fixed top-[calc(0.85rem+var(--safe-top))] right-4 z-30 md:hidden">
        <AudioControl compact />
      </div>

      {/* Mobile Floating Glass Bottom Dock */}
      <nav
        aria-label={UNIVERSE_COPY.navigation.brandLabel}
        className="pointer-events-none fixed inset-x-0 bottom-[calc(0.85rem+var(--safe-bottom))] z-30 flex justify-center px-3 md:hidden"
      >
        <div className="pointer-events-auto flex max-w-full items-center gap-1.5 rounded-full border border-champagne/20 bg-deep-plum/78 px-3 py-2 shadow-glass backdrop-blur-2xl">
          {mobileDockChapters.map((chapter) => {
            const Icon = ICON_MAP[chapter.icon];
            const isActive = location.pathname === chapter.route;
            return (
              <Link
                key={chapter.id}
                to={chapter.route}
                aria-label={chapter.title}
                onClick={() => audioEngine.playSfx('pop')}
                className={cn(
                  'flex min-w-12 flex-col items-center gap-0.5 rounded-full px-2.5 py-1.5 text-[10px] font-medium transition-colors',
                  isActive
                    ? 'bg-warm-gold/20 text-warm-gold'
                    : 'text-ink-secondary hover:text-champagne',
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="max-w-12 truncate">{chapter.title}</span>
              </Link>
            );
          })}

          <button
            type="button"
            aria-label={UNIVERSE_COPY.navigation.mapButtonLabel}
            onClick={() => {
              audioEngine.playSfx('chime');
              setMapOpen(true);
            }}
            className="flex cursor-pointer items-center gap-2 rounded-full border border-warm-gold/40 bg-warm-gold/18 px-3.5 py-1.5 text-xs font-semibold text-warm-gold transition-colors hover:bg-warm-gold/28"
          >
            <ProgressRing
              value={progressPercent}
              size={22}
              strokeWidth={3}
              showValue={false}
              label={UNIVERSE_COPY.navigation.chaptersVisitedLabel}
            />
            <span>{UNIVERSE_COPY.navigation.mapShortLabel}</span>
          </button>
        </div>
      </nav>

      <ConstellationMap
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        chapters={chapters}
        activeRoute={location.pathname}
      />
    </>
  );
}
