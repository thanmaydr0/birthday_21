import { motion } from 'framer-motion';
import { ArrowRight, Check, Lock, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { type ChapterDefinition, type ConstellationShape, getChapters } from '@/app/chapters';
import { Button, GlassCard, SmartImage, Sparkle, useToast } from '@/components/ui';
import { HOME_COPY } from '@/content/home';
import { usePhotos, useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';
import { cn } from '@/lib/cn';
import { useProgress } from '@/lib/progress';

export interface ChapterConstellationsProps {
  onNavigateChapter: (chapter: ChapterDefinition) => void;
}

function ConstellationSvg({
  shape,
  lit,
}: {
  shape: ConstellationShape;
  lit: boolean;
}) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="h-24 w-24 shrink-0 overflow-visible">
      {shape.edges.map(([fromIdx, toIdx], idx) => {
        const a = shape.stars[fromIdx];
        const b = shape.stars[toIdx];
        if (!a || !b) return null;
        return (
          <line
            key={idx}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={lit ? 'rgba(242, 200, 121, 0.72)' : 'rgba(246, 227, 197, 0.28)'}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        );
      })}
      {shape.stars.map((star, idx) => (
        <circle
          key={idx}
          cx={star.x}
          cy={star.y}
          r={star.size ?? (lit ? 2.6 : 2)}
          fill={lit ? '#F2C879' : '#DDD3E8'}
          style={
            lit
              ? { filter: 'drop-shadow(0 0 6px rgba(242, 200, 121, 0.9))' }
              : undefined
          }
        />
      ))}
    </svg>
  );
}

/**
 * Interactive chapter constellations hub: star map + preview on desktop, scroll-snap deck on mobile.
 */
export function ChapterConstellations({ onNavigateChapter }: ChapterConstellationsProps) {
  const photosApi = usePhotos();
  const reducedMotion = useReducedMotion();
  const { pushToast } = useToast();
  const visitedChapters = useProgress((s) => s.visitedChapters);

  const chapters = useMemo(
    () => getChapters().filter((chapter) => chapter.id !== 'home'),
    [],
  );

  const [selectedId, setSelectedId] = useState<string | null>(
    () => chapters[0]?.id ?? null,
  );

  const visitedNonFinaleCount = visitedChapters.filter(
    (id) => id !== 'home' && id !== 'finale',
  ).length;
  const finaleUnlocked = visitedNonFinaleCount >= 5;

  const activePreview =
    chapters.find((c) => c.id === selectedId) ?? chapters[0];
  const previewPhoto = activePreview
    ? photosApi.forChapter(activePreview.id)
    : undefined;

  const handleChapterTravel = (chapter: ChapterDefinition) => {
    if (chapter.id === 'finale' && !finaleUnlocked) {
      pushToast({
        title: HOME_COPY.constellations.finaleEarlyToastTitle,
        description: HOME_COPY.constellations.finaleEarlyToastBody,
        tone: 'info',
      });
    }
    audioEngine.playSfx('chime');
    onNavigateChapter(chapter);
  };

  return (
    <section aria-labelledby="constellations-heading" className="mx-auto w-full max-w-6xl">
      <div className="mb-6 text-center">
        <h2
          id="constellations-heading"
          className="font-display text-3xl font-semibold text-champagne sm:text-4xl"
        >
          {HOME_COPY.constellations.heading}
        </h2>
        <p className="mt-1.5 text-xs text-ink-secondary sm:text-sm">
          {HOME_COPY.constellations.subheading}
        </p>
      </div>

      {chapters.length === 0 ? (
        <GlassCard padding="lg" className="mx-auto max-w-xl text-center">
          <Sparkle size="md" tone="gold" className="mb-3" />
          <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
            {HOME_COPY.constellations.emptyNotice}
          </p>
        </GlassCard>
      ) : (
        <>
          {/* Desktop Interactive Constellation Sky + Preview */}
          <div className="hidden items-stretch gap-6 md:grid md:grid-cols-[1.3fr_0.9fr]">
            <GlassCard padding="md" className="flex flex-col justify-between">
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                {chapters.map((chapter) => {
                  const isVisited = visitedChapters.includes(chapter.id);
                  const isSelected = activePreview?.id === chapter.id;
                  const isDimmedFinale = chapter.id === 'finale' && !finaleUnlocked;
                  const isPulsingFinale = chapter.id === 'finale' && finaleUnlocked && !isVisited;

                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      onMouseEnter={() => setSelectedId(chapter.id)}
                      onFocus={() => setSelectedId(chapter.id)}
                      onClick={() => {
                        if (!isSelected) {
                          setSelectedId(chapter.id);
                          audioEngine.playSfx('pop');
                        } else {
                          handleChapterTravel(chapter);
                        }
                      }}
                      className={cn(
                        'group relative flex cursor-pointer flex-col items-center rounded-2xl border p-4 text-center transition-all duration-base ease-luxe',
                        isSelected
                          ? 'border-warm-gold/65 bg-warm-gold/12 shadow-glow-gold'
                          : isVisited
                            ? 'border-rose-gold/45 bg-deep-plum/65 shadow-glow-rose'
                            : 'border-champagne/15 bg-midnight/45 hover:border-champagne/35',
                        isDimmedFinale && 'opacity-55',
                        isPulsingFinale && !reducedMotion && 'animate-pulse',
                      )}
                    >
                      <ConstellationSvg
                        shape={chapter.constellation}
                        lit={isSelected || isVisited}
                      />
                      <span className="font-display mt-2 text-lg font-semibold text-champagne">
                        {chapter.title}
                      </span>
                      <span className="mt-1 inline-flex items-center gap-1 text-[10px] tracking-wider text-ink-muted uppercase">
                        {isVisited ? (
                          <>
                            <Check className="h-3 w-3 text-warm-gold" />
                            <span>{HOME_COPY.constellations.visitedTag}</span>
                          </>
                        ) : isDimmedFinale ? (
                          <>
                            <Lock className="h-3 w-3 text-soft-lavender" />
                            <span>{HOME_COPY.constellations.unvisitedTag}</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-3 w-3 text-rose-gold" />
                            <span>{HOME_COPY.constellations.unvisitedTag}</span>
                          </>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-4 text-center text-xs text-ink-muted">
                {HOME_COPY.constellations.previewTapHint}
              </p>
            </GlassCard>

            {/* Preview Side Card */}
            {activePreview ? (
              <motion.div
                key={activePreview.id}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reducedMotion ? 0.01 : 0.28 }}
              >
                <GlassCard tilt glow="gold" padding="lg" className="flex h-full flex-col justify-between">
                  <div>
                    {previewPhoto ? (
                      <SmartImage
                        photo={previewPhoto}
                        aspectRatio={1.45}
                        sizes="360px"
                        className="mb-4 w-full rounded-2xl"
                      />
                    ) : null}
                    <h3 className="font-display text-3xl font-semibold text-champagne">
                      {activePreview.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {activePreview.subtitle}
                    </p>
                    {activePreview.id === 'finale' ? (
                      <p className="mt-3 text-xs text-soft-lavender italic">
                        {finaleUnlocked
                          ? HOME_COPY.constellations.finaleUnlockedHint
                          : HOME_COPY.constellations.finaleLockedHint}
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-6">
                    <Button
                      variant="glow"
                      className="w-full"
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                      onClick={() => handleChapterTravel(activePreview)}
                    >
                      {HOME_COPY.constellations.openChapterCta}
                    </Button>
                  </div>
                </GlassCard>
              </motion.div>
            ) : null}
          </div>

          {/* Mobile Vertical Scroll-Snap Deck */}
          <div className="flex snap-y snap-mandatory flex-col gap-5 md:hidden">
            {chapters.map((chapter) => {
              const cover = photosApi.forChapter(chapter.id);
              const isVisited = visitedChapters.includes(chapter.id);
              const isDimmedFinale = chapter.id === 'finale' && !finaleUnlocked;

              return (
                <div key={chapter.id} className="snap-center">
                  <GlassCard
                    glow={isVisited ? 'gold' : 'none'}
                    padding="md"
                    className={cn(isDimmedFinale && 'opacity-65')}
                  >
                    {cover ? (
                      <SmartImage
                        photo={cover}
                        aspectRatio={1.35}
                        sizes="92vw"
                        className="mb-4 w-full rounded-2xl"
                      />
                    ) : null}
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display text-2xl font-semibold text-champagne">
                          {chapter.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                          {chapter.subtitle}
                        </p>
                      </div>
                      <ConstellationSvg
                        shape={chapter.constellation}
                        lit={isVisited}
                      />
                    </div>
                    <div className="mt-4">
                      <Button
                        variant={isVisited ? 'glass' : 'glow'}
                        size="sm"
                        className="w-full"
                        rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                        onClick={() => handleChapterTravel(chapter)}
                      >
                        {HOME_COPY.constellations.openChapterCta}
                      </Button>
                    </div>
                  </GlassCard>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
