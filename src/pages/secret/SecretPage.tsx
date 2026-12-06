import { AnimatePresence, motion } from 'framer-motion';
import { Compass, Film, KeyRound, Lock, Sparkles, Unlock } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Divider, GlassCard, Reveal, SmartImage, Sparkle, SplitText } from '@/components/ui';
import { GENERATED_VIDEOS } from '@/content/media.generated';
import { SECRET_COPY } from '@/content/secret';
import { usePhotos, useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';
import { launchConfettiCannons } from '@/lib/celebration';
import { useProgress } from '@/lib/progress';
import { discoverSecret, getAllSecrets } from '@/lib/secrets';

/**
 * Private Secret chapter (`/secret`, hidden from main nav), unlocked via any easter-egg trigger.
 */
export default function SecretPage() {
  const navigate = useNavigate();
  const photosApi = usePhotos();
  const reducedMotion = useReducedMotion();

  const foundSecrets = useProgress((s) => s.foundSecrets);
  const secretUnlocked = useProgress((s) => s.secretUnlocked);
  const secretUnlockReason = useProgress((s) => s.secretUnlockReason);
  const unlockSecretRoom = useProgress((s) => s.unlockSecretRoom);

  const [finalLineRevealed, setFinalLineRevealed] = useState(false);

  const distinctSecretChapters = useMemo(() => {
    const byId = new Map(getAllSecrets().map((s) => [s.id, s]));
    const chapters = new Set<string>();
    for (const id of foundSecrets) {
      const def = byId.get(id);
      if (def?.chapterId && def.chapterId !== 'secret') {
        chapters.add(def.chapterId);
      }
    }
    return chapters.size;
  }, [foundSecrets]);

  const unlocked = secretUnlocked || distinctSecretChapters >= 3;

  // Ensure direct unlock state persists if user met the 3-chapter condition beforehand
  useEffect(() => {
    if (distinctSecretChapters >= 3 && !secretUnlocked) {
      unlockSecretRoom('3 different chapter secrets');
      discoverSecret('secret-door-found');
    }
  }, [distinctSecretChapters, secretUnlocked, unlockSecretRoom]);

  const featuredPhoto = photosApi.couple()[0] ?? photosApi.hero();
  const optionalVideo = GENERATED_VIDEOS[0];

  const handleRevealFinalLine = () => {
    setFinalLineRevealed(true);
    audioEngine.start();
    audioEngine.playSfx('chime');
    launchConfettiCannons(reducedMotion);
    discoverSecret('secret-door-found');
  };

  if (!unlocked) {
    return (
      <main
        id="main-content"
        className="min-h-dvh-safe mx-auto flex w-full max-w-2xl items-center justify-center px-4 pt-20 pb-32 sm:px-8 sm:pt-28"
      >
        <Reveal className="w-full">
          <GlassCard glow="aurora" padding="lg" className="text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-champagne/20 bg-midnight/65 px-4 py-1.5 text-xs tracking-[0.22em] text-warm-gold uppercase">
              <Lock className="h-3.5 w-3.5" />
              <span>{SECRET_COPY.lockedView.eyebrow}</span>
            </div>

            <SplitText
              as="h1"
              text={SECRET_COPY.lockedView.title}
              by="word"
              shimmer
              trigger="mount"
              className="font-display text-3xl font-semibold sm:text-5xl"
            />

            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-secondary sm:text-base">
              {SECRET_COPY.lockedView.description}
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-sky-300/35 bg-sky-400/12 px-4 py-1.5 text-xs font-medium text-sky-200">
              <KeyRound className="h-3.5 w-3.5" />
              <span>
                {SECRET_COPY.lockedView.progressPrefix}: {distinctSecretChapters} / 3
              </span>
            </div>

            <Divider className="my-6" />

            <div className="text-left">
              <p className="text-xs font-semibold tracking-wider text-warm-gold uppercase">
                {SECRET_COPY.lockedView.cluesHeading}
              </p>
              <ul className="mt-3 space-y-2.5 text-sm text-ink-secondary">
                {SECRET_COPY.lockedView.clues.map((clue, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Sparkle size="xs" tone="blue" className="mt-1.5 shrink-0" />
                    <span>{clue}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex justify-center">
              <Button
                variant="glow"
                leftIcon={<Compass className="h-4 w-4" />}
                onClick={() => {
                  audioEngine.playSfx('whoosh');
                  void navigate('/home');
                }}
              >
                {SECRET_COPY.lockedView.returnCta}
              </Button>
            </div>
          </GlassCard>
        </Reveal>
      </main>
    );
  }

  return (
    <main
      id="main-content"
      className="min-h-dvh-safe mx-auto w-full max-w-4xl px-4 pt-20 pb-32 sm:px-8 sm:pt-28 sm:pb-24"
    >
      <header className="text-center">
        <Reveal direction="down">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-warm-gold/35 bg-deep-plum/70 px-4 py-1.5 text-xs tracking-[0.22em] text-warm-gold uppercase backdrop-blur-md">
            <Unlock className="h-3.5 w-3.5" />
            <span>{SECRET_COPY.unlockedView.eyebrow}</span>
          </div>
        </Reveal>

        <SplitText
          as="h1"
          text={SECRET_COPY.unlockedView.title}
          by="word"
          shimmer
          trigger="mount"
          className="font-display text-4xl font-semibold sm:text-6xl"
        />

        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
          {SECRET_COPY.unlockedView.lead}
        </p>

        {secretUnlockReason ? (
          <p className="mt-2 font-mono text-[11px] tracking-wider text-sky-300/85 uppercase">
            {SECRET_COPY.unlockedView.unlockedViaPrefix}: {secretUnlockReason}
          </p>
        ) : null}
      </header>

      <Divider className="my-8" />

      <div className="space-y-8">
        {/* Private note */}
        <Reveal>
          <GlassCard glow="gold" padding="lg" className="space-y-4">
            {SECRET_COPY.unlockedView.paragraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className="text-sm leading-relaxed text-ink-primary sm:text-base sm:leading-loose"
              >
                {paragraph}
              </p>
            ))}
          </GlassCard>
        </Reveal>

        {/* Private photo / optional video */}
        {featuredPhoto || optionalVideo ? (
          <Reveal delay={0.1}>
            <div className={optionalVideo ? 'grid gap-6 md:grid-cols-2' : 'mx-auto max-w-md'}>
              {featuredPhoto ? (
                <GlassCard tilt glow="rose" padding="sm" className="overflow-hidden">
                  <div className="aspect-4/5 overflow-hidden rounded-2xl">
                    <SmartImage
                      photo={featuredPhoto}
                      alt={featuredPhoto.caption}
                      sizes="(max-width: 640px) 92vw, 440px"
                      className="h-full w-full"
                    />
                  </div>
                  <p className="font-hand mt-3 px-2 pb-1 text-center text-lg text-champagne">
                    {SECRET_COPY.unlockedView.photoCaption}
                  </p>
                </GlassCard>
              ) : null}

              {optionalVideo ? (
                <GlassCard glow="gold" padding="sm" className="flex flex-col justify-between">
                  <div className="mb-2 flex items-center gap-2 px-1 text-xs font-medium tracking-wider text-warm-gold uppercase">
                    <Film className="h-3.5 w-3.5" />
                    <span>{SECRET_COPY.unlockedView.videoHeading}</span>
                  </div>
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full overflow-hidden rounded-2xl border border-champagne/15 bg-midnight"
                  >
                    <source src={optionalVideo.src} type={optionalVideo.mimeType} />
                  </video>
                </GlassCard>
              ) : null}
            </div>
          </Reveal>
        ) : null}

        {/* Interactive Final Hidden Line Seal */}
        <Reveal delay={0.15}>
          <GlassCard glow="aurora" padding="lg" className="text-center">
            <AnimatePresence mode="wait">
              {!finalLineRevealed ? (
                <motion.div
                  key="hidden-btn"
                  initial={{ opacity: 0.9 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                >
                  <Button
                    variant="glow"
                    size="lg"
                    leftIcon={<Sparkles className="h-4 w-4" />}
                    onClick={handleRevealFinalLine}
                  >
                    {SECRET_COPY.unlockedView.hiddenLineCta}
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  key="revealed-line"
                  initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.65 }}
                  className="space-y-4"
                >
                  <p className="text-xs tracking-[0.22em] text-warm-gold uppercase">
                    {SECRET_COPY.unlockedView.hiddenLineRevealedLabel}
                  </p>
                  <p className="font-display text-2xl leading-relaxed font-semibold text-champagne italic sm:text-4xl">
                    {SECRET_COPY.unlockedView.hiddenLine}
                  </p>
                  <p className="font-hand text-2xl text-rose-gold">
                    {SECRET_COPY.unlockedView.signoff}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </GlassCard>
        </Reveal>
      </div>

      <div className="mt-12 flex justify-center">
        <Button
          variant="glass"
          size="md"
          leftIcon={<Compass className="h-4 w-4" />}
          onClick={() => {
            audioEngine.playSfx('whoosh');
            void navigate('/home');
          }}
        >
          {SECRET_COPY.unlockedView.backHomeCta}
        </Button>
      </div>
    </main>
  );
}
