import { motion } from 'framer-motion';
import { Check, Lock, MailOpen } from 'lucide-react';
import { useState } from 'react';
import { Sparkle, useToast } from '@/components/ui';
import { LETTERS_COPY, type OpenWhenEnvelope } from '@/content/letter';
import { useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';
import { cn } from '@/lib/cn';
import { useProgress } from '@/lib/progress';
import { discoverSecret } from '@/lib/secrets';
import { OpenWhenModal } from './OpenWhenModal';

function isEnvelopeLocked(env: OpenWhenEnvelope): boolean {
  if (!env.lockedUntil) return false;
  const target = new Date(env.lockedUntil).getTime();
  return Number.isFinite(target) && Date.now() < target;
}

/**
 * Interactive grid of "Open When..." envelopes with locked 22nd-birthday shake and persistent read state.
 */
export function OpenWhenSection() {
  const reducedMotion = useReducedMotion();
  const { pushToast } = useToast();
  const openedIds = useProgress((s) => s.openedEnvelopeIds);
  const markEnvelopeOpened = useProgress((s) => s.markEnvelopeOpened);

  const [activeEnvelope, setActiveEnvelope] = useState<OpenWhenEnvelope | null>(null);
  const [shakingId, setShakingId] = useState<string | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);

  const envelopes = LETTERS_COPY.openWhen.envelopes;
  const unlockedCount = envelopes.filter((e) => !isEnvelopeLocked(e)).length;
  const openedUnlockedCount = envelopes.filter(
    (e) => !isEnvelopeLocked(e) && openedIds.includes(e.id),
  ).length;

  const handleEnvelopeClick = (env: OpenWhenEnvelope) => {
    audioEngine.start();

    if (isEnvelopeLocked(env)) {
      audioEngine.playSfx('pop');
      setShakingId(env.id);
      window.setTimeout(() => setShakingId(null), 550);
      pushToast({
        title: env.title,
        description: env.lockedMessage,
        tone: 'info',
      });
      return;
    }

    audioEngine.playSfx('paper');
    setOpeningId(env.id);
    const wasNew = markEnvelopeOpened(env.id);

    if (wasNew && openedUnlockedCount + 1 >= unlockedCount) {
      discoverSecret('letters-all-opened');
    }

    window.setTimeout(
      () => {
        setOpeningId(null);
        audioEngine.playSfx('chime');
        setActiveEnvelope(env);
      },
      reducedMotion ? 0 : 260,
    );
  };

  return (
    <section aria-labelledby="open-when-heading" className="mx-auto mt-16 max-w-5xl">
      <div className="mb-7 text-center">
        <h2
          id="open-when-heading"
          className="font-display text-3xl font-semibold text-champagne sm:text-5xl"
        >
          {LETTERS_COPY.openWhen.heading}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-ink-secondary">
          {LETTERS_COPY.openWhen.subheading}
        </p>
        <p className="mt-2 font-mono text-xs text-warm-gold">
          {openedUnlockedCount} / {unlockedCount} {LETTERS_COPY.openWhen.progressLabel}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {envelopes.map((env) => {
          const locked = isEnvelopeLocked(env);
          const opened = openedIds.includes(env.id);
          const isShaking = shakingId === env.id;
          const isOpening = openingId === env.id;

          return (
            <motion.button
              key={env.id}
              type="button"
              onClick={() => handleEnvelopeClick(env)}
              animate={
                isShaking && !reducedMotion
                  ? { x: [0, -7, 7, -5, 5, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.42 }}
              whileHover={reducedMotion ? undefined : { y: -4 }}
              whileTap={reducedMotion ? undefined : { scale: 0.98 }}
              className={cn(
                'group relative flex min-h-44 cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border p-5 text-left backdrop-blur-xl transition-colors duration-base ease-luxe',
                locked
                  ? 'border-soft-lavender/25 bg-midnight/60 opacity-85 hover:border-soft-lavender/45'
                  : opened
                    ? 'border-warm-gold/45 bg-deep-plum/60 shadow-glow-gold'
                    : 'border-champagne/20 bg-deep-plum/75 shadow-glass hover:border-rose-gold/55',
              )}
            >
              {/* Decorative Envelope Flap Seam */}
              <svg
                viewBox="0 0 320 90"
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-20 w-full"
                preserveAspectRatio="none"
              >
                <motion.path
                  d="M0 0 H320 L160 76 Z"
                  fill={opened ? 'rgba(242, 200, 121, 0.08)' : 'rgba(42, 27, 92, 0.55)'}
                  stroke={opened ? 'rgba(242, 200, 121, 0.35)' : 'rgba(246, 227, 197, 0.16)'}
                  strokeWidth="1.2"
                  animate={isOpening && !reducedMotion ? { opacity: 0.2, y: -12 } : { opacity: 1, y: 0 }}
                />
              </svg>

              {/* Status Badge + Wax Dot */}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-medium tracking-wider uppercase',
                    locked
                      ? 'border-soft-lavender/30 bg-midnight/75 text-soft-lavender'
                      : opened
                        ? 'border-warm-gold/35 bg-warm-gold/15 text-warm-gold'
                        : 'border-rose-gold/35 bg-rose-gold/15 text-blush',
                  )}
                >
                  {locked ? (
                    <>
                      <Lock className="h-3 w-3" />
                      <span>{LETTERS_COPY.openWhen.lockedBadge}</span>
                    </>
                  ) : opened ? (
                    <>
                      <Check className="h-3 w-3" />
                      <span>{LETTERS_COPY.openWhen.openedBadge}</span>
                    </>
                  ) : (
                    <>
                      <MailOpen className="h-3 w-3" />
                      <span>{LETTERS_COPY.openWhen.unreadBadge}</span>
                    </>
                  )}
                </span>

                <Sparkle
                  size="sm"
                  tone={locked ? 'lavender' : opened ? 'gold' : 'blush'}
                />
              </div>

              <div className="relative z-10 mt-6">
                <h3 className="font-hand text-2xl leading-snug text-champagne sm:text-[1.65rem]">
                  {env.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {env.teaser}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>

      <OpenWhenModal
        envelope={activeEnvelope}
        onClose={() => setActiveEnvelope(null)}
      />
    </section>
  );
}
