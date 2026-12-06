import { AnimatePresence, motion } from 'framer-motion';
import { Check, Plus, Sparkles, Trash2 } from 'lucide-react';
import { type SyntheticEvent, useCallback, useMemo, useState } from 'react';
import { Button, GlassCard, Reveal, Sparkle, useToast } from '@/components/ui';
import { FUTURE_COPY } from '@/content/future';
import { useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';
import { cn } from '@/lib/cn';
import { useProgress } from '@/lib/progress';
import { discoverSecret } from '@/lib/secrets';

interface UnifiedDream {
  id: string;
  text: string;
  tag: string;
  isCustom: boolean;
}

/**
 * Interactive shared wishlist where she can check off dreams or add new persisted ones.
 */
export function DreamListSection() {
  const reducedMotion = useReducedMotion();
  const { pushToast } = useToast();

  const completedDreamIds = useProgress((s) => s.completedDreamIds);
  const customDreams = useProgress((s) => s.customDreams);
  const toggleDreamCompleted = useProgress((s) => s.toggleDreamCompleted);
  const addCustomDream = useProgress((s) => s.addCustomDream);
  const removeCustomDream = useProgress((s) => s.removeCustomDream);

  const [draftDream, setDraftDream] = useState('');
  const [burstDreamId, setBurstDreamId] = useState<string | null>(null);

  const allDreams = useMemo<readonly UnifiedDream[]>(() => {
    const starter = FUTURE_COPY.dreams.starterDreams.map((item) => ({
      id: item.id,
      text: item.text,
      tag: item.eraTag,
      isCustom: false,
    }));
    const custom = customDreams.map((item) => ({
      id: item.id,
      text: item.text,
      tag: FUTURE_COPY.dreams.customBadge,
      isCustom: true,
    }));
    return [...starter, ...custom];
  }, [customDreams]);

  const completedCount = useMemo(
    () => allDreams.filter((dream) => completedDreamIds.includes(dream.id)).length,
    [allDreams, completedDreamIds],
  );

  const triggerSparkleBurst = useCallback((id: string) => {
    setBurstDreamId(id);
    window.setTimeout(() => {
      setBurstDreamId((curr) => (curr === id ? null : curr));
    }, 850);
  }, []);

  const handleToggle = useCallback(
    (id: string) => {
      const checkedNow = toggleDreamCompleted(id);
      if (checkedNow) {
        audioEngine.playSfx('sparkle');
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          navigator.vibrate(18);
        }
        triggerSparkleBurst(id);
      } else {
        audioEngine.playSfx('pop');
      }
    },
    [toggleDreamCompleted, triggerSparkleBurst],
  );

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const created = addCustomDream(draftDream);
    if (!created) return;

    setDraftDream('');
    audioEngine.playSfx('chime');
    triggerSparkleBurst(created.id);
    pushToast({
      title: FUTURE_COPY.dreams.sparkleToastTitle,
      description: FUTURE_COPY.dreams.sparkleToastBody,
      tone: 'star',
    });
    discoverSecret('future-horizon-keeper');
  };

  return (
    <section aria-labelledby="dream-list-heading">
      <Reveal>
        <GlassCard glow="gold" padding="lg" className="mx-auto max-w-3xl">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="dream-list-heading"
                className="font-display text-2xl font-semibold text-champagne sm:text-3xl"
              >
                {FUTURE_COPY.dreams.heading}
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                {FUTURE_COPY.dreams.subheading}
              </p>
            </div>
            <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-warm-gold/35 bg-midnight/60 px-3.5 py-1.5 text-xs font-medium text-warm-gold sm:self-auto">
              <Sparkles className="h-3.5 w-3.5" />
              <span className="tabular-nums">
                {completedCount} / {allDreams.length}{' '}
                {FUTURE_COPY.dreams.completedCountSuffix}
              </span>
            </div>
          </div>

          <ul className="mt-6 space-y-3" aria-label={FUTURE_COPY.dreams.heading}>
            <AnimatePresence initial={false}>
              {allDreams.map((dream) => {
                const checked = completedDreamIds.includes(dream.id);
                const bursting = burstDreamId === dream.id && !reducedMotion;

                return (
                  <motion.li
                    key={dream.id}
                    layout={!reducedMotion}
                    initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.35 }}
                    className={cn(
                      'relative overflow-hidden rounded-2xl border px-4 py-3.5 transition-colors duration-300',
                      checked
                        ? 'border-warm-gold/50 bg-warm-gold/10'
                        : 'border-champagne/15 bg-midnight/45 hover:border-champagne/30',
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => handleToggle(dream.id)}
                        className="group flex flex-1 items-start gap-3 text-left focus-visible:outline-none"
                      >
                        <span
                          className={cn(
                            'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all duration-300',
                            checked
                              ? 'border-warm-gold bg-warm-gold text-midnight shadow-glow-gold'
                              : 'border-champagne/40 bg-deep-plum/70 text-transparent group-hover:border-warm-gold/70',
                          )}
                        >
                          <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span
                            className={cn(
                              'block text-sm leading-relaxed transition-colors sm:text-base',
                              checked
                                ? 'text-champagne line-through decoration-warm-gold/60 decoration-1'
                                : 'text-ink-primary',
                            )}
                          >
                            {dream.text}
                          </span>
                          <span className="mt-1 inline-block text-[11px] tracking-wider text-sky-300/85 uppercase">
                            {dream.tag}
                          </span>
                        </span>
                      </button>

                      {dream.isCustom ? (
                        <button
                          type="button"
                          aria-label={FUTURE_COPY.dreams.removeDreamAria}
                          onClick={() => {
                            audioEngine.playSfx('pop');
                            removeCustomDream(dream.id);
                          }}
                          className="shrink-0 rounded-full p-1.5 text-ink-muted transition-colors hover:bg-champagne/10 hover:text-rose-gold"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      ) : null}
                    </div>

                    {/* Localized sparkle celebration burst */}
                    <AnimatePresence>
                      {bursting ? (
                        <motion.div
                          aria-hidden="true"
                          initial={{ opacity: 0, scale: 0.7 }}
                          animate={{ opacity: 1, scale: 1.08 }}
                          exit={{ opacity: 0, scale: 1.25 }}
                          transition={{ duration: 0.65 }}
                          className="pointer-events-none absolute inset-y-0 right-10 flex items-center gap-2"
                        >
                          <Sparkle size="sm" tone="gold" />
                          <Sparkle size="xs" tone="blue" delaySeconds={0.1} />
                          <Sparkle size="sm" tone="blush" delaySeconds={0.2} />
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>

          {/* Add your own dream */}
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
            <label htmlFor="custom-dream-input" className="sr-only">
              {FUTURE_COPY.dreams.inputPlaceholder}
            </label>
            <input
              id="custom-dream-input"
              type="text"
              value={draftDream}
              maxLength={140}
              onChange={(e) => setDraftDream(e.target.value)}
              placeholder={FUTURE_COPY.dreams.inputPlaceholder}
              className="min-h-11 flex-1 rounded-full border border-champagne/25 bg-midnight/75 px-5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-warm-gold focus:outline-none"
            />
            <Button
              type="submit"
              variant="glow"
              disabled={!draftDream.trim()}
              leftIcon={<Plus className="h-4 w-4" />}
              className="shrink-0"
            >
              {FUTURE_COPY.dreams.addButtonLabel}
            </Button>
          </form>
        </GlassCard>
      </Reveal>
    </section>
  );
}
