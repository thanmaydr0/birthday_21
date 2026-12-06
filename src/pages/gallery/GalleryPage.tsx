import confetti from 'canvas-confetti';
import { ArrowRight, Compass, Film, Heart, LayoutGrid, Layers, Play, Sparkles } from 'lucide-react';
import { type ComponentType, useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getNext } from '@/app/chapters';
import {
  Button,
  Divider,
  GlassCard,
  Reveal,
  Sparkle,
  SplitText,
} from '@/components/ui';
import {
  GALLERY_COPY,
  type GalleryFilterId,
  type GalleryViewMode,
} from '@/content/gallery';
import type { CuratedPhoto } from '@/content/photos.types';
import { useLocalStorage, usePhotos, useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';
import { useProgress } from '@/lib/progress';
import { discoverSecret } from '@/lib/secrets';
import { ConstellationView } from './ConstellationView';
import { FilmStripView } from './FilmStripView';
import { GalleryLightbox } from './GalleryLightbox';
import { GridView } from './GridView';
import { PolaroidPileView } from './PolaroidPileView';
import { SlideshowOverlay } from './SlideshowOverlay';

const FILTER_ORDER: readonly GalleryFilterId[] = ['all', 'her', 'couple', 'scenic'];
const VIEW_MODES: ReadonlyArray<{
  id: GalleryViewMode;
  icon: ComponentType<{ className?: string }>;
}> = [
  { id: 'constellation', icon: Sparkles },
  { id: 'polaroid', icon: Layers },
  { id: 'filmstrip', icon: Film },
  { id: 'grid', icon: LayoutGrid },
];

/**
 * Memory Gallery chapter (`/gallery`): four view modes, filters, lightbox, slideshow, and 10-favorite secret.
 */
export default function GalleryPage() {
  const navigate = useNavigate();
  const photosApi = usePhotos();
  const reducedMotion = useReducedMotion();

  const favoriteIds = useProgress((s) => s.favoritePhotoIds);
  const toggleFavoritePhoto = useProgress((s) => s.toggleFavoritePhoto);
  const foundSecrets = useProgress((s) => s.foundSecrets);

  const [viewMode, setViewMode] = useLocalStorage<GalleryViewMode>(
    'gallery-view-mode',
    'constellation',
  );
  const [filter, setFilter] = useState<GalleryFilterId>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [slideshowOpen, setSlideshowOpen] = useState(false);

  const allGallery = photosApi.gallery();

  const filteredPhotos = useMemo<readonly CuratedPhoto[]>(() => {
    if (filter === 'all') return allGallery;
    if (filter === 'scenic') {
      return allGallery.filter((p) => p.category === 'scenic' || p.category === 'detail');
    }
    return allGallery.filter((p) => p.category === filter);
  }, [allGallery, filter]);

  const handleToggleFavorite = useCallback(
    (photoId: string) => {
      const wasFav = favoriteIds.includes(photoId);
      toggleFavoritePhoto(photoId);
      const nextCount = wasFav ? favoriteIds.length - 1 : favoriteIds.length + 1;

      if (!wasFav && nextCount >= 10) {
        const result = discoverSecret('gallery-ten-favorites');
        if (result?.firstTime && !reducedMotion) {
          void confetti({
            particleCount: 46,
            spread: 76,
            origin: { y: 0.35 },
            colors: ['#F2C879', '#FF5FA2', '#7DD3FC', '#F6E3C5'],
            disableForReducedMotion: true,
          });
        }
      }
    },
    [favoriteIds, reducedMotion, toggleFavoritePhoto],
  );

  const handleOpenLightbox = useCallback(
    (photo: CuratedPhoto) => {
      const idx = filteredPhotos.findIndex((p) => p.id === photo.id);
      audioEngine.playSfx('pop');
      setLightboxIndex(idx >= 0 ? idx : 0);
    },
    [filteredPhotos],
  );

  const secretUnlocked =
    favoriteIds.length >= 10 || foundSecrets.includes('gallery-ten-favorites');

  const nextChapter = getNext('gallery');
  const nextLabel = nextChapter
    ? `${GALLERY_COPY.nextChapterCtaPrefix} ${nextChapter.title}`
    : GALLERY_COPY.fallbackHomeCta;

  return (
    <main
      id="main-content"
      className="min-h-dvh-safe mx-auto w-full max-w-6xl px-4 pt-20 pb-32 sm:px-8 sm:pt-28 sm:pb-24"
    >
      {/* Header */}
      <header className="text-center">
        <Reveal direction="down">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-champagne/20 bg-deep-plum/60 px-4 py-1.5 text-xs tracking-[0.22em] text-warm-gold uppercase backdrop-blur-md">
            <Sparkle size="xs" tone="gold" />
            <span>{GALLERY_COPY.eyebrow}</span>
            <Sparkle size="xs" tone="blush" delaySeconds={0.8} />
          </div>
        </Reveal>

        <SplitText
          as="h1"
          text={GALLERY_COPY.title}
          by="word"
          shimmer
          trigger="mount"
          className="font-display text-4xl font-semibold sm:text-6xl"
        />

        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
          {GALLERY_COPY.subtitle}
        </p>

        {/* Controls Bar: Filters + View Switcher + Favorites + Slideshow */}
        <div className="mt-7 flex flex-col items-center gap-4">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {FILTER_ORDER.map((id) => (
              <Button
                key={id}
                size="sm"
                variant={filter === id ? 'glow' : 'glass'}
                onClick={() => {
                  audioEngine.playSfx('pop');
                  setFilter(id);
                }}
              >
                {GALLERY_COPY.filters[id]}
              </Button>
            ))}

            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-gold/35 bg-deep-plum/65 px-3.5 py-2 text-xs font-medium text-champagne">
              <Heart className="h-3.5 w-3.5 fill-aurora-magenta text-aurora-magenta" />
              <span>
                {GALLERY_COPY.favoritesLabel}: {favoriteIds.length}
              </span>
            </span>

            <Button
              size="sm"
              variant="glass"
              leftIcon={<Play className="h-3.5 w-3.5" />}
              disabled={filteredPhotos.length === 0}
              onClick={() => {
                audioEngine.playSfx('chime');
                setSlideshowOpen(true);
              }}
            >
              {GALLERY_COPY.slideshowCta}
            </Button>
          </div>

          <div
            role="tablist"
            aria-label={GALLERY_COPY.title}
            className="flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-champagne/18 bg-midnight/60 p-1.5 backdrop-blur-xl"
          >
            {VIEW_MODES.map((mode) => {
              const Icon = mode.icon;
              const active = viewMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    audioEngine.playSfx('pop');
                    setViewMode(mode.id);
                  }}
                  className={
                    active
                      ? 'inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-warm-gold px-3.5 py-1.5 text-xs font-semibold text-midnight transition-all'
                      : 'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:text-champagne'
                  }
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{GALLERY_COPY.viewModes[mode.id]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* 10-Favorites Secret Banner */}
      {secretUnlocked ? (
        <Reveal className="mx-auto mt-6 max-w-xl">
          <GlassCard glow="rose" padding="sm" className="text-center">
            <p className="font-display text-xl font-semibold text-champagne">
              {GALLERY_COPY.secret.bannerTitle}
            </p>
            <p className="mt-1 text-xs text-ink-secondary">
              {GALLERY_COPY.secret.bannerBody}
            </p>
          </GlassCard>
        </Reveal>
      ) : null}

      <Divider className="my-8" />

      {/* Active Gallery Mode */}
      {filteredPhotos.length === 0 ? (
        <p className="py-12 text-center text-sm text-ink-muted">
          {GALLERY_COPY.emptyFilterMessage}
        </p>
      ) : (
        <>
          {viewMode === 'constellation' ? (
            <ConstellationView
              photos={filteredPhotos}
              favoriteIds={favoriteIds}
              onOpenLightbox={handleOpenLightbox}
              onToggleFavorite={handleToggleFavorite}
            />
          ) : null}

          {viewMode === 'polaroid' ? (
            <PolaroidPileView
              photos={filteredPhotos}
              favoriteIds={favoriteIds}
              onOpenLightbox={handleOpenLightbox}
              onToggleFavorite={handleToggleFavorite}
            />
          ) : null}

          {viewMode === 'filmstrip' ? (
            <FilmStripView
              key={filter}
              photos={filteredPhotos}
              favoriteIds={favoriteIds}
              onOpenLightbox={handleOpenLightbox}
              onToggleFavorite={handleToggleFavorite}
            />
          ) : null}

          {viewMode === 'grid' ? (
            <GridView
              photos={filteredPhotos}
              favoriteIds={favoriteIds}
              onOpenLightbox={handleOpenLightbox}
              onToggleFavorite={handleToggleFavorite}
            />
          ) : null}
        </>
      )}

      {/* Next Chapter Footer CTA */}
      <div className="mt-14 flex justify-center">
        <Button
          variant="glow"
          size="lg"
          leftIcon={<Compass className="h-4 w-4" />}
          rightIcon={<ArrowRight className="h-4 w-4" />}
          onClick={() => {
            audioEngine.playSfx('chime');
            void navigate(nextChapter?.route ?? '/home');
          }}
        >
          {nextLabel}
        </Button>
      </div>

      <GalleryLightbox
        photos={filteredPhotos}
        activeIndex={lightboxIndex}
        favoriteIds={favoriteIds}
        onChangeIndex={setLightboxIndex}
        onToggleFavorite={handleToggleFavorite}
        onStartSlideshow={() => setSlideshowOpen(true)}
      />

      <SlideshowOverlay
        open={slideshowOpen}
        photos={filteredPhotos}
        onClose={() => setSlideshowOpen(false)}
      />
    </main>
  );
}
