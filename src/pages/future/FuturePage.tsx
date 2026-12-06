import { ArrowRight, Compass, Plane, Ticket } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getNext } from '@/app/chapters';
import { Button, Divider, Reveal, Sparkle, SplitText } from '@/components/ui';
import { FUTURE_COPY } from '@/content/future';
import { audioEngine } from '@/lib/audio';
import { CouponsWalletSection } from './CouponsWalletSection';
import { DreamListSection } from './DreamListSection';
import { JourneyMapSection } from './JourneyMapSection';
import { PromisesSection } from './PromisesSection';

/**
 * Future & Coupons (`/future`): winding night-sky journey map, persisted wishlist,
 * parallax promises, and interactive scratch-off birthday coupons.
 */
export default function FuturePage() {
  const navigate = useNavigate();
  const nextChapter = getNext('future');
  const nextLabel = nextChapter
    ? `${FUTURE_COPY.nextChapterCtaPrefix} ${nextChapter.title}`
    : FUTURE_COPY.fallbackHomeCta;

  const scrollToSection = (sectionId: string) => {
    audioEngine.playSfx('pop');
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <main
      id="main-content"
      className="min-h-dvh-safe mx-auto w-full max-w-5xl px-4 pt-20 pb-32 sm:px-8 sm:pt-28 sm:pb-24"
    >
      <header className="text-center">
        <Reveal direction="down">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-champagne/20 bg-deep-plum/60 px-4 py-1.5 text-xs tracking-[0.22em] text-warm-gold uppercase backdrop-blur-md">
            <Sparkle size="xs" tone="blue" />
            <span>{FUTURE_COPY.eyebrow}</span>
            <Sparkle size="xs" tone="gold" delaySeconds={0.8} />
          </div>
        </Reveal>

        <SplitText
          as="h1"
          text={FUTURE_COPY.title}
          by="word"
          shimmer
          trigger="mount"
          className="font-display text-4xl font-semibold sm:text-6xl"
        />

        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
          {FUTURE_COPY.subtitle}
        </p>

        {/* Quick Section Anchor Pills */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button
            size="sm"
            variant="glass"
            leftIcon={<Plane className="h-3.5 w-3.5 text-sky-300" />}
            onClick={() => scrollToSection('section-our-future')}
          >
            {FUTURE_COPY.sectionNav.futureTab}
          </Button>
          <Button
            size="sm"
            variant="glass"
            leftIcon={<Ticket className="h-3.5 w-3.5 text-warm-gold" />}
            onClick={() => scrollToSection('section-coupons')}
          >
            {FUTURE_COPY.sectionNav.couponsTab}
          </Button>
        </div>
      </header>

      <Divider className="my-10" />

      {/* Section A: Our Future */}
      <div id="section-our-future" className="scroll-mt-24 space-y-16 sm:space-y-20">
        <JourneyMapSection />
        <DreamListSection />
        <PromisesSection />
      </div>

      <Divider className="my-14 sm:my-16" />

      {/* Section B: Birthday Coupons */}
      <div id="section-coupons" className="scroll-mt-24">
        <CouponsWalletSection />
      </div>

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
