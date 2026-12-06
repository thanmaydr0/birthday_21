import { AnimatePresence, motion } from 'framer-motion';
import { Check, Compass, Sparkles, X } from 'lucide-react';
import { useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import type { ChapterDefinition } from '@/app/chapters';
import { UNIVERSE_COPY } from '@/content/universe';
import { usePhotos, useReducedMotion } from '@/hooks';
import { useMotionParallax } from '@/hooks/useMotionParallax';
import { audioEngine } from '@/lib/audio';
import { cn } from '@/lib/cn';
import { useProgress } from '@/lib/progress';
import { Button } from './Button';
import { useDialogAccessibility } from './dialogUtils';
import { IconButton } from './IconButton';
import { SmartImage } from './SmartImage';
import { Sparkle } from './Sparkle';

export interface ConstellationMapProps {
  open: boolean;
  onClose: () => void;
  chapters: readonly ChapterDefinition[];
  activeRoute: string;
}

interface StarCoordinate {
  x: number;
  y: number;
}

function getConstellationNodes(count: number): StarCoordinate[] {
  if (count <= 0) return [];
  return Array.from({ length: count }, (_, idx) => {
    const t = count === 1 ? 0.5 : idx / (count - 1);
    const x = 12 + t * 76;
    const wave = Math.sin(t * Math.PI * 2.2) * 18;
    const y = 48 + wave + (idx % 2 === 0 ? -6 : 6);
    return { x, y };
  });
}

/**
 * Full-screen interactive sky chart plotting registered chapters as connected stars.
 */
export function ConstellationMap({
  open,
  onClose,
  chapters,
  activeRoute,
}: ConstellationMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const photosApi = usePhotos();
  const visitedChapters = useProgress((s) => s.visitedChapters);
  const { gyroPermissionState, requestGyroPermission } = useMotionParallax();

  const [focusedChapterId, setFocusedChapterId] = useState<string | null>(null);

  const handleClose = () => {
    setFocusedChapterId(null);
    onClose();
  };

  useDialogAccessibility(open, containerRef, handleClose);

  const nodes = useMemo(
    () => getConstellationNodes(chapters.length),
    [chapters.length],
  );

  const activePreview =
    chapters.find((c) => c.id === focusedChapterId) ??
    chapters.find((c) => c.route === activeRoute) ??
    chapters[0];
  const previewPhoto = activePreview
    ? photosApi.forChapter(activePreview.id)
    : undefined;

  const handleSelectChapter = (chapter: ChapterDefinition) => {
    audioEngine.playSfx('chime');
    handleClose();
    void navigate(chapter.route);
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          ref={containerRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.34, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-midnight/92 px-4 pt-[calc(1rem+var(--safe-top))] pb-[calc(1.5rem+var(--safe-bottom))] backdrop-blur-2xl sm:px-8 sm:py-8"
        >
          {/* Header */}
          <div className="mx-auto flex w-full max-w-6xl items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs tracking-[0.22em] text-warm-gold uppercase">
                <Sparkle size="xs" tone="gold" />
                <span>{UNIVERSE_COPY.navigation.brandLabel}</span>
              </div>
              <h2
                id={titleId}
                className="font-display mt-1 text-3xl font-semibold text-champagne sm:text-5xl"
              >
                {UNIVERSE_COPY.navigation.mapTitle}
              </h2>
              <p className="mt-1 max-w-md text-xs text-ink-secondary sm:text-sm">
                {UNIVERSE_COPY.navigation.mapSubtitle}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {gyroPermissionState === 'idle' ? (
                <Button
                  size="sm"
                  variant="glass"
                  leftIcon={<Compass className="h-3.5 w-3.5" />}
                  onClick={() => {
                    void requestGyroPermission();
                  }}
                >
                  {UNIVERSE_COPY.navigation.motionPromptLabel}
                </Button>
              ) : null}
              <IconButton
                icon={<X className="h-5 w-5" />}
                label={UNIVERSE_COPY.navigation.closeMapLabel}
                variant="glass"
                onClick={handleClose}
              />
            </div>
          </div>

          {/* Interactive Sky Map Canvas + Preview */}
          <div className="mx-auto my-6 grid w-full max-w-6xl flex-1 items-center gap-6 lg:grid-cols-[1.35fr_0.9fr]">
            {chapters.length === 0 ? (
              <div className="col-span-full flex flex-col items-center justify-center rounded-panel border border-champagne/15 bg-deep-plum/45 p-10 text-center">
                <Sparkle size="lg" tone="gold" />
                <p className="mt-4 max-w-md text-sm text-ink-secondary sm:text-base">
                  {UNIVERSE_COPY.navigation.emptyConstellationMessage}
                </p>
              </div>
            ) : (
              <>
                <div className="relative h-72 w-full overflow-hidden rounded-panel border border-champagne/15 bg-deep-plum/35 sm:h-96">
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    {nodes.map((node, idx) => {
                      const nextNode = nodes[idx + 1];
                      if (!nextNode) return null;
                      return (
                        <line
                          key={idx}
                          x1={node.x}
                          y1={node.y}
                          x2={nextNode.x}
                          y2={nextNode.y}
                          stroke="rgba(242, 200, 121, 0.35)"
                          strokeWidth="0.35"
                          strokeDasharray="1.4 1.2"
                        />
                      );
                    })}
                  </svg>

                  {chapters.map((chapter, idx) => {
                    const coord = nodes[idx] ?? { x: 50, y: 50 };
                    const isVisited = visitedChapters.includes(chapter.id);
                    const isFocused = activePreview?.id === chapter.id;
                    const isCurrent = chapter.route === activeRoute;

                    return (
                      <button
                        key={chapter.id}
                        type="button"
                        onMouseEnter={() => setFocusedChapterId(chapter.id)}
                        onFocus={() => setFocusedChapterId(chapter.id)}
                        onClick={() => {
                          if (!isFocused) {
                            setFocusedChapterId(chapter.id);
                            audioEngine.playSfx('pop');
                          } else {
                            handleSelectChapter(chapter);
                          }
                        }}
                        style={{
                          left: `${coord.x}%`,
                          top: `${coord.y}%`,
                        }}
                        aria-label={chapter.title}
                        className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus-visible:outline-none"
                      >
                        <span
                          className={cn(
                            'flex h-8 w-8 items-center justify-center rounded-full border transition-all duration-base ease-luxe sm:h-10 sm:w-10',
                            isFocused || isCurrent
                              ? 'scale-115 border-warm-gold bg-warm-gold/25 shadow-glow-gold'
                              : isVisited
                                ? 'border-rose-gold/65 bg-rose-gold/20'
                                : 'border-champagne/30 bg-midnight/80 hover:border-warm-gold/65',
                          )}
                        >
                          <Sparkle
                            size={isFocused ? 'md' : 'sm'}
                            tone={isFocused || isCurrent ? 'gold' : isVisited ? 'blush' : 'champagne'}
                          />
                        </span>
                        <span
                          className={cn(
                            'mt-1.5 block max-w-24 truncate text-center text-[11px] font-medium transition-colors',
                            isFocused ? 'text-warm-gold' : 'text-ink-secondary',
                          )}
                        >
                          {chapter.title}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Hovered / Focused Preview Card */}
                {activePreview ? (
                  <motion.div
                    key={activePreview.id}
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reducedMotion ? 0.01 : 0.28 }}
                    className="overflow-hidden rounded-panel border border-champagne/20 bg-deep-plum/70 p-5 shadow-glass backdrop-blur-xl"
                  >
                    {previewPhoto ? (
                      <SmartImage
                        photo={previewPhoto}
                        aspectRatio={1.55}
                        sizes="(max-width: 1024px) 92vw, 380px"
                        className="mb-4 w-full rounded-2xl"
                      />
                    ) : null}

                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs tracking-[0.2em] text-warm-gold uppercase">
                        {UNIVERSE_COPY.transition.chapterPrefix}{' '}
                        {String(activePreview.order).padStart(2, '0')}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-champagne/15 bg-midnight/60 px-2.5 py-0.5 text-[11px] text-champagne">
                        {visitedChapters.includes(activePreview.id) ? (
                          <>
                            <Check className="h-3 w-3 text-warm-gold" />
                            <span>{UNIVERSE_COPY.navigation.visitedBadge}</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-3 w-3 text-rose-gold" />
                            <span>{UNIVERSE_COPY.navigation.unvisitedBadge}</span>
                          </>
                        )}
                      </span>
                    </div>

                    <h3 className="font-display text-2xl font-semibold text-champagne sm:text-3xl">
                      {activePreview.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                      {activePreview.subtitle}
                    </p>

                    <div className="mt-5">
                      <Button
                        variant="glow"
                        size="md"
                        className="w-full"
                        onClick={() => handleSelectChapter(activePreview)}
                      >
                        {UNIVERSE_COPY.navigation.openChapterCta}
                      </Button>
                    </div>
                  </motion.div>
                ) : null}
              </>
            )}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
