import { ArrowRight, Compass } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getNext } from '@/app/chapters';
import { Button, Divider, Reveal, Sparkle, SplitText } from '@/components/ui';
import { LETTERS_COPY } from '@/content/letter';
import { audioEngine } from '@/lib/audio';
import { LoveLetterPaper } from './LoveLetterPaper';
import { OpenWhenSection } from './OpenWhenSection';
import { VoiceNotePlayer } from './VoiceNotePlayer';

/**
 * Letters chapter (`/letters`): wax-sealed typewriter love letter, optional voice message, and Open When envelopes.
 */
export default function LettersPage() {
  const navigate = useNavigate();
  const nextChapter = getNext('letters');
  const nextLabel = nextChapter
    ? `${LETTERS_COPY.nextChapterCtaPrefix} ${nextChapter.title}`
    : LETTERS_COPY.fallbackHomeCta;

  return (
    <main
      id="main-content"
      className="min-h-dvh-safe mx-auto w-full max-w-6xl px-4 pt-20 pb-32 sm:px-8 sm:pt-28 sm:pb-24"
    >
      <header className="text-center">
        <Reveal direction="down">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-champagne/20 bg-deep-plum/60 px-4 py-1.5 text-xs tracking-[0.22em] text-warm-gold uppercase backdrop-blur-md">
            <Sparkle size="xs" tone="gold" />
            <span>{LETTERS_COPY.eyebrow}</span>
            <Sparkle size="xs" tone="blush" delaySeconds={0.8} />
          </div>
        </Reveal>

        <SplitText
          as="h1"
          text={LETTERS_COPY.title}
          by="word"
          shimmer
          trigger="mount"
          className="font-display text-4xl font-semibold sm:text-6xl"
        />

        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
          {LETTERS_COPY.subtitle}
        </p>
      </header>

      <Divider className="my-8" />

      <LoveLetterPaper />

      <VoiceNotePlayer />

      <Divider className="my-12" />

      <OpenWhenSection />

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
    </main>
  );
}
