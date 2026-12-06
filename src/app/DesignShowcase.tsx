import { Heart, Sparkles, Volume2 } from 'lucide-react';
import { useState } from 'react';
import {
  Button,
  Divider,
  GlassCard,
  IconButton,
  Modal,
  ProgressRing,
  Reveal,
  Sheet,
  Sparkle,
  SplitText,
  Tooltip,
  useToast,
} from '@/components/ui';
import { DESIGN_SHOWCASE_COPY } from '@/content/designShowcase';
import { cn } from '@/lib/cn';
import { applyChapterMood } from '@/lib/mood';

/**
 * Dev-only design system gallery at `/__design`. Tree-shaken out of production builds.
 */
export default function DesignShowcase() {
  const { pushToast } = useToast();
  const [activeMoodId, setActiveMoodId] = useState<string>(
    DESIGN_SHOWCASE_COPY.moodPresets[0]?.id ?? 'midnight-gold',
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [progressValue, setProgressValue] = useState(70);

  const handleMoodChange = (id: string) => {
    const preset = DESIGN_SHOWCASE_COPY.moodPresets.find((m) => m.id === id);
    if (!preset) return;
    setActiveMoodId(id);
    applyChapterMood(preset.mood);
  };

  const { sections } = DESIGN_SHOWCASE_COPY;

  return (
    <main
      id="main-content"
      className="min-h-dvh-safe mx-auto w-full max-w-5xl px-4 py-10 sm:px-8 sm:py-16"
    >
      {/* Hero Header */}
      <header className="text-center">
        <Reveal direction="down">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-champagne/20 bg-deep-plum/60 px-4 py-1.5 text-xs tracking-[0.22em] text-warm-gold uppercase backdrop-blur-md">
            <Sparkle size="xs" tone="gold" />
            <span>{DESIGN_SHOWCASE_COPY.eyebrow}</span>
            <Sparkle size="xs" tone="blush" delaySeconds={1.1} />
          </div>
        </Reveal>

        <SplitText
          as="h1"
          text={DESIGN_SHOWCASE_COPY.title}
          by="word"
          shimmer
          trigger="mount"
          className="font-display text-5xl font-semibold tracking-tight sm:text-7xl"
        />

        <Reveal delay={0.2}>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
            {DESIGN_SHOWCASE_COPY.subtitle}
          </p>
        </Reveal>

        {/* Runtime mood switcher */}
        <Reveal delay={0.3}>
          <div className="mt-7 flex flex-col items-center gap-2.5">
            <span className="text-xs tracking-[0.18em] text-ink-muted uppercase">
              {DESIGN_SHOWCASE_COPY.moodBarTitle}
            </span>
            <div className="flex flex-wrap justify-center gap-2">
              {DESIGN_SHOWCASE_COPY.moodPresets.map((preset) => (
                <Button
                  key={preset.id}
                  size="sm"
                  variant={activeMoodId === preset.id ? 'glow' : 'glass'}
                  onClick={() => handleMoodChange(preset.id)}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </div>
        </Reveal>
      </header>

      <Divider className="my-10" />

      <div className="grid gap-8 sm:gap-10">
        {/* Palette */}
        <Reveal>
          <section aria-labelledby="showcase-palette">
            <h2
              id="showcase-palette"
              className="font-display text-2xl font-semibold text-champagne sm:text-3xl"
            >
              {sections.palette.title}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">{sections.palette.subtitle}</p>
            <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
              {DESIGN_SHOWCASE_COPY.swatches.map((swatch) => (
                <div
                  key={swatch.name}
                  className="flex flex-col overflow-hidden rounded-2xl border border-champagne/15 bg-deep-plum/45 backdrop-blur-md"
                >
                  <div className={cn('h-14 w-full', swatch.swatchClass)} />
                  <div className="p-2.5">
                    <p className="text-xs font-medium text-champagne">{swatch.name}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-ink-muted">{swatch.hex}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* Typography */}
        <Reveal>
          <section aria-labelledby="showcase-type">
            <GlassCard padding="lg">
              <h2
                id="showcase-type"
                className="mb-4 text-xs tracking-[0.2em] text-warm-gold uppercase"
              >
                {sections.typography.title}
              </h2>
              <p className="font-display text-4xl font-semibold text-champagne sm:text-5xl">
                {sections.typography.displaySample}
              </p>
              <p className="font-display mt-1 text-2xl text-rose-gold italic sm:text-3xl">
                {sections.typography.displayItalicSample}
              </p>
              <p className="font-hand mt-4 text-3xl text-blush sm:text-4xl">
                {sections.typography.handwritingSample}
              </p>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
                {sections.typography.bodySample}
              </p>
            </GlassCard>
          </section>
        </Reveal>

        {/* Buttons, IconButton, Tooltip */}
        <Reveal>
          <section aria-labelledby="showcase-buttons">
            <GlassCard padding="lg">
              <h2
                id="showcase-buttons"
                className="mb-5 font-display text-2xl font-semibold text-champagne sm:text-3xl"
              >
                {sections.buttons.title}
              </h2>
              <div className="flex flex-wrap items-center gap-3.5">
                <Button
                  variant="glow"
                  leftIcon={<Sparkles className="h-4 w-4" />}
                  onClick={() =>
                    pushToast({
                      title: sections.buttons.toastMessage,
                      tone: 'star',
                    })
                  }
                >
                  {sections.buttons.glowLabel}
                </Button>
                <Button variant="glass">{sections.buttons.glassLabel}</Button>
                <Button variant="ghost">{sections.buttons.ghostLabel}</Button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Tooltip content={sections.buttons.tooltipText} placement="top">
                  <IconButton
                    icon={<Sparkles className="h-4 w-4" />}
                    label={sections.buttons.iconLabels.sparkle}
                    variant="glow"
                  />
                </Tooltip>
                <Tooltip content={sections.buttons.iconLabels.heart} placement="top">
                  <IconButton
                    icon={<Heart className="h-4 w-4" />}
                    label={sections.buttons.iconLabels.heart}
                    variant="glass"
                  />
                </Tooltip>
                <Tooltip content={sections.buttons.iconLabels.sound} placement="top">
                  <IconButton
                    icon={<Volume2 className="h-4 w-4" />}
                    label={sections.buttons.iconLabels.sound}
                    variant="ghost"
                  />
                </Tooltip>
              </div>
            </GlassCard>
          </section>
        </Reveal>

        {/* Glass Cards */}
        <section aria-labelledby="showcase-cards">
          <h2
            id="showcase-cards"
            className="mb-4 font-display text-2xl font-semibold text-champagne sm:text-3xl"
          >
            {sections.cards.title}
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            <Reveal direction="left">
              <GlassCard tilt glow="rose" padding="lg" className="h-full">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs tracking-[0.18em] text-rose-gold uppercase">
                    {sections.cards.tiltCardTag}
                  </span>
                  <Sparkle size="sm" tone="blush" />
                </div>
                <h3 className="font-display text-2xl font-semibold text-champagne">
                  {sections.cards.tiltCardTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {sections.cards.tiltCardBody}
                </p>
              </GlassCard>
            </Reveal>

            <Reveal direction="right" staggerIndex={1}>
              <GlassCard glow="none" padding="lg" className="h-full">
                <div className="mb-2 flex items-center justify-between">
                  <Sparkle size="sm" tone="lavender" delaySeconds={0.7} />
                </div>
                <h3 className="font-display text-2xl font-semibold text-champagne">
                  {sections.cards.staticCardTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {sections.cards.staticCardBody}
                </p>
              </GlassCard>
            </Reveal>
          </div>
        </section>

        {/* SplitText & ProgressRing */}
        <Reveal>
          <section aria-labelledby="showcase-motion">
            <GlassCard padding="lg">
              <h2
                id="showcase-motion"
                className="mb-5 font-display text-2xl font-semibold text-champagne sm:text-3xl"
              >
                {sections.motion.title}
              </h2>

              <div className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
                <div className="space-y-3">
                  <SplitText
                    as="h3"
                    text={sections.motion.splitWordsLabel}
                    by="word"
                    className="font-display text-3xl font-medium text-champagne"
                  />
                  <SplitText
                    as="p"
                    text={sections.motion.splitCharsLabel}
                    by="char"
                    shimmer
                    className="font-display text-2xl font-semibold italic"
                  />
                  <p className="text-sm text-ink-muted">{sections.motion.revealCaption}</p>
                </div>

                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setProgressValue((prev) => (prev >= 100 ? 25 : prev + 25))}
                    className="cursor-pointer rounded-full focus-visible:outline-2"
                    aria-label={sections.motion.progressLabel}
                  >
                    <ProgressRing value={progressValue} label={sections.motion.progressLabel} />
                  </button>
                  <div className="text-sm">
                    <p className="font-medium text-champagne">{sections.motion.progressLabel}</p>
                    <p className="text-xs text-ink-muted">{sections.motion.progressCaption}</p>
                  </div>
                </div>
              </div>
            </GlassCard>
          </section>
        </Reveal>

        {/* Overlays: Modal, Sheet, Toast */}
        <Reveal>
          <section aria-labelledby="showcase-overlays">
            <GlassCard padding="lg">
              <h2
                id="showcase-overlays"
                className="mb-5 font-display text-2xl font-semibold text-champagne sm:text-3xl"
              >
                {sections.overlays.title}
              </h2>
              <div className="flex flex-wrap gap-3">
                <Button variant="glass" onClick={() => setModalOpen(true)}>
                  {sections.overlays.openModalLabel}
                </Button>
                <Button variant="glass" onClick={() => setSheetOpen(true)}>
                  {sections.overlays.openSheetLabel}
                </Button>
                <Button
                  variant="glow"
                  onClick={() =>
                    pushToast({
                      title: sections.overlays.toastTitle,
                      description: sections.overlays.toastDescription,
                      tone: 'rose',
                    })
                  }
                >
                  {sections.overlays.triggerToastLabel}
                </Button>
              </div>
            </GlassCard>
          </section>
        </Reveal>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={sections.overlays.modalTitle}
        description={sections.overlays.modalDescription}
      >
        <p className="text-sm leading-relaxed">{sections.overlays.modalBody}</p>
        <div className="mt-6 flex justify-end">
          <Button variant="glow" size="sm" onClick={() => setModalOpen(false)}>
            {sections.overlays.modalConfirmLabel}
          </Button>
        </div>
      </Modal>

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={sections.overlays.sheetTitle}
        description={sections.overlays.sheetDescription}
      >
        <p className="text-sm leading-relaxed">{sections.overlays.sheetBody}</p>
      </Sheet>
    </main>
  );
}
