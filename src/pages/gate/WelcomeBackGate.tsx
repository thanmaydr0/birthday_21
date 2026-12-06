import { ArrowRight, RotateCcw } from 'lucide-react';
import { Button, GlassCard, Reveal, Sparkle, SplitText } from '@/components/ui';
import { GATE_COPY } from '@/content/gate';
import { audioEngine } from '@/lib/audio';

export interface WelcomeBackGateProps {
  onEnterHome: () => void;
  onReplayIntro: () => void;
}

/**
 * Returning-visitor gate screen allowing instant re-entry or optional intro replay.
 */
export function WelcomeBackGate({
  onEnterHome,
  onReplayIntro,
}: WelcomeBackGateProps) {
  const { welcomeBack, addressedTo } = GATE_COPY;

  return (
    <div className="mx-auto w-full max-w-md px-5 text-center">
      <Reveal direction="down">
        <p className="font-hand text-3xl text-rose-gold sm:text-4xl">
          {addressedTo}
        </p>
      </Reveal>

      <Reveal delay={0.12}>
        <GlassCard tilt glow="gold" padding="lg" className="mt-5">
          <div className="mb-3 flex items-center justify-center gap-2 text-xs tracking-[0.2em] text-warm-gold uppercase">
            <Sparkle size="xs" tone="gold" />
            <span>{welcomeBack.eyebrow}</span>
            <Sparkle size="xs" tone="blush" delaySeconds={0.8} />
          </div>

          <SplitText
            as="h1"
            text={welcomeBack.heading}
            shimmer
            trigger="mount"
            className="font-display text-3xl font-semibold sm:text-4xl"
          />

          <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-ink-secondary">
            {welcomeBack.message}
          </p>

          <div className="mt-7 flex flex-col gap-3">
            <Button
              variant="glow"
              size="lg"
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => {
                audioEngine.start();
                audioEngine.playSfx('chime');
                onEnterHome();
              }}
            >
              {welcomeBack.enterCta}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={() => {
                audioEngine.start();
                audioEngine.playSfx('pop');
                onReplayIntro();
              }}
            >
              {welcomeBack.replayCta}
            </Button>
          </div>
        </GlassCard>
      </Reveal>
    </div>
  );
}
