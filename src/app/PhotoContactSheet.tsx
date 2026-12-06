import { Star } from 'lucide-react';
import { useState } from 'react';
import {
  Button,
  Divider,
  GlassCard,
  Reveal,
  SmartImage,
  Sparkle,
  SplitText,
} from '@/components/ui';
import { CURATED_PHOTOS } from '@/content/photos.curated';
import { GENERATED_PHOTOS } from '@/content/photos.generated';
import type { CuratedPhoto, PhotoCategory } from '@/content/photos.types';
import { PHOTO_SHOWCASE_COPY } from '@/content/photoShowcase';
import { usePhotos } from '@/hooks';

type FilterTab = 'all' | PhotoCategory;

const FILTER_TABS: readonly FilterTab[] = ['all', 'her', 'couple', 'scenic', 'detail'];

function PhotoTile({ photo }: { photo: CuratedPhoto }) {
  return (
    <GlassCard padding="none" className="flex h-full flex-col overflow-hidden">
      <div className="relative">
        <SmartImage
          photo={photo}
          aspectRatio={0.85}
          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 24vw"
          className="w-full"
        />

        {/* Role badges */}
        <div className="pointer-events-none absolute top-2.5 left-2.5 z-20 flex flex-wrap gap-1.5">
          {photo.roles.includes('hero') ? (
            <span className="rounded-full bg-warm-gold px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-midnight uppercase shadow-sm">
              {PHOTO_SHOWCASE_COPY.heroBadge}
            </span>
          ) : null}
          {photo.coverForChapter ? (
            <span className="rounded-full border border-champagne/30 bg-midnight/80 px-2.5 py-0.5 text-[10px] font-medium tracking-wider text-champagne uppercase backdrop-blur-md">
              {PHOTO_SHOWCASE_COPY.coverBadgePrefix}: {photo.coverForChapter}
            </span>
          ) : null}
          {photo.roles.includes('timeline') ? (
            <span className="rounded-full border border-rose-gold/35 bg-midnight/80 px-2.5 py-0.5 text-[10px] font-medium text-rose-gold backdrop-blur-md">
              {PHOTO_SHOWCASE_COPY.timelineBadge}
            </span>
          ) : null}
          {photo.roles.includes('memory') ? (
            <span className="rounded-full border border-soft-lavender/35 bg-midnight/80 px-2.5 py-0.5 text-[10px] font-medium text-soft-lavender backdrop-blur-md">
              {PHOTO_SHOWCASE_COPY.memoryBadge}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-2.5 p-3.5">
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="rounded-full bg-champagne/10 px-2 py-0.5 text-[10px] tracking-widest text-warm-gold uppercase">
              {photo.category}
            </span>
            <span className="inline-flex items-center gap-0.5 text-warm-gold" aria-label={`${photo.quality} / 5`}>
              {Array.from({ length: photo.quality }).map((_, idx) => (
                <Star key={idx} className="h-3 w-3 fill-current" />
              ))}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-champagne sm:text-sm">
            {photo.caption}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-champagne/10 pt-2">
          <code className="truncate font-mono text-[10px] text-ink-muted">
            {photo.id}
          </code>
          <div className="flex shrink-0 items-center gap-1" aria-hidden="true">
            {photo.palette.map((hex, i) => (
              <span
                key={`${hex}-${i}`}
                style={{ backgroundColor: hex }}
                className="h-2.5 w-2.5 rounded-full border border-white/15"
              />
            ))}
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

/**
 * Dev-only contact sheet route (`/__photos`) displaying curated photos by category.
 */
export default function PhotoContactSheet() {
  const photosApi = usePhotos();
  const [filter, setFilter] = useState<FilterTab>('all');

  const hero = photosApi.hero();
  const allKept = photosApi.all();
  const galleryList = photosApi.gallery();
  const coverCount = allKept.filter((p) => p.coverForChapter).length;
  const rejectedCount = Math.max(0, GENERATED_PHOTOS.length - CURATED_PHOTOS.length);

  const visiblePhotos =
    filter === 'all' ? allKept : photosApi.byCategory(filter);

  return (
    <main
      id="main-content"
      className="min-h-dvh-safe mx-auto w-full max-w-6xl px-4 py-10 sm:px-8 sm:py-14"
    >
      <header className="text-center">
        <Reveal direction="down">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-champagne/20 bg-deep-plum/60 px-4 py-1.5 text-xs tracking-[0.22em] text-warm-gold uppercase backdrop-blur-md">
            <Sparkle size="xs" tone="gold" />
            <span>{PHOTO_SHOWCASE_COPY.eyebrow}</span>
            <Sparkle size="xs" tone="blush" delaySeconds={0.9} />
          </div>
        </Reveal>

        <SplitText
          as="h1"
          text={PHOTO_SHOWCASE_COPY.title}
          by="word"
          shimmer
          trigger="mount"
          className="font-display text-4xl font-semibold sm:text-6xl"
        />

        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
          {PHOTO_SHOWCASE_COPY.subtitle}
        </p>

        {/* Summary stats */}
        <div className="mt-7 grid grid-cols-2 gap-3 sm:mx-auto sm:max-w-2xl sm:grid-cols-4">
          {[
            { label: PHOTO_SHOWCASE_COPY.statsLabels.kept, value: allKept.length },
            { label: PHOTO_SHOWCASE_COPY.statsLabels.gallery, value: galleryList.length },
            { label: PHOTO_SHOWCASE_COPY.statsLabels.covers, value: coverCount },
            { label: PHOTO_SHOWCASE_COPY.statsLabels.rejected, value: rejectedCount },
          ].map((stat) => (
            <GlassCard key={stat.label} padding="sm" className="text-center">
              <p className="font-display text-2xl font-semibold text-warm-gold sm:text-3xl">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[11px] tracking-wider text-ink-muted uppercase">
                {stat.label}
              </p>
            </GlassCard>
          ))}
        </div>
      </header>

      <Divider className="my-8" />

      {/* Hero Spotlight */}
      {hero ? (
        <Reveal className="mb-10">
          <GlassCard glow="gold" padding="md" className="mx-auto max-w-2xl">
            <div className="grid items-center gap-5 sm:grid-cols-[220px_1fr]">
              <SmartImage
                photo={hero}
                priority
                aspectRatio={0.8}
                sizes="(max-width: 640px) 88vw, 220px"
                className="w-full rounded-2xl"
              />
              <div className="space-y-2.5 text-left">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-warm-gold/20 px-3 py-1 text-xs font-medium tracking-wider text-warm-gold uppercase">
                  <Sparkle size="xs" tone="gold" />
                  {PHOTO_SHOWCASE_COPY.heroBadge}
                </span>
                <p className="font-display text-2xl font-medium text-champagne italic">
                  {hero.caption}
                </p>
                <p className="font-mono text-xs text-ink-muted">{hero.id}</p>
              </div>
            </div>
          </GlassCard>
        </Reveal>
      ) : null}

      {/* Category Filter Bar */}
      <div className="mb-7 flex flex-wrap justify-center gap-2">
        {FILTER_TABS.map((tab) => {
          const count =
            tab === 'all' ? allKept.length : photosApi.byCategory(tab).length;
          return (
            <Button
              key={tab}
              size="sm"
              variant={filter === tab ? 'glow' : 'glass'}
              onClick={() => setFilter(tab)}
            >
              {PHOTO_SHOWCASE_COPY.categoryLabels[tab]} ({count})
            </Button>
          );
        })}
      </div>

      {/* Contact Sheet Grid */}
      {visiblePhotos.length === 0 ? (
        <p className="py-12 text-center text-sm text-ink-muted">
          {PHOTO_SHOWCASE_COPY.emptyCategory}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visiblePhotos.map((photo) => (
            <PhotoTile key={photo.id} photo={photo} />
          ))}
        </div>
      )}
    </main>
  );
}
