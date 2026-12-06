import { ArrowLeft, ArrowRight, Compass, Gamepad2, Heart, HelpCircle, Sparkles } from 'lucide-react';
import { type ComponentType, useCallback, useState } from 'react';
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
import { GAMES_COPY, type MiniGameId } from '@/content/games';
import { audioEngine } from '@/lib/audio';
import { useProgress } from '@/lib/progress';
import { discoverSecret } from '@/lib/secrets';
import { HeartCatcherGame } from './HeartCatcherGame';
import { KnowUsQuizGame } from './KnowUsQuizGame';
import { MemoryMatchGame } from './MemoryMatchGame';

const GAME_ICONS: Record<
  Exclude<MiniGameId, 'hub'>,
  ComponentType<{ className?: string }>
> = {
  memory: Sparkles,
  quiz: HelpCircle,
  catcher: Gamepad2,
};

/**
 * Games hub (`/games`): three polished mini-games sharing a persisted Love Points score.
 */
export default function GamesPage() {
  const navigate = useNavigate();
  const [activeGame, setActiveGame] = useState<MiniGameId>('hub');

  const lovePoints = useProgress((s) => s.lovePoints);
  const memoryBestMoves = useProgress((s) => s.memoryBestMoves);
  const quizBestScore = useProgress((s) => s.quizBestScore);
  const quizTitle = useProgress((s) => s.quizTitle);
  const catcherHighScore = useProgress((s) => s.catcherHighScore);

  const handlePointsEarned = useCallback(() => {
    const currentTotal = useProgress.getState().lovePoints;
    if (currentTotal >= 150) {
      discoverSecret('games-arcade-star');
    }
  }, []);

  const nextChapter = getNext('games');
  const nextLabel = nextChapter
    ? `${GAMES_COPY.nextChapterCtaPrefix} ${nextChapter.title}`
    : GAMES_COPY.fallbackHomeCta;

  return (
    <main
      id="main-content"
      className="min-h-dvh-safe mx-auto w-full max-w-5xl px-4 pt-20 pb-32 sm:px-8 sm:pt-28 sm:pb-24"
    >
      <header className="text-center">
        <Reveal direction="down">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-champagne/20 bg-deep-plum/60 px-4 py-1.5 text-xs tracking-[0.22em] text-warm-gold uppercase backdrop-blur-md">
            <Sparkle size="xs" tone="gold" />
            <span>{GAMES_COPY.eyebrow}</span>
            <Sparkle size="xs" tone="blush" delaySeconds={0.8} />
          </div>
        </Reveal>

        <SplitText
          as="h1"
          text={GAMES_COPY.title}
          by="word"
          shimmer
          trigger="mount"
          className="font-display text-4xl font-semibold sm:text-6xl"
        />

        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
          {GAMES_COPY.subtitle}
        </p>

        {/* Love Points Score Pill */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-warm-gold/40 bg-deep-plum/70 px-5 py-2 shadow-glow-gold backdrop-blur-md">
            <Heart className="h-4 w-4 fill-aurora-magenta text-aurora-magenta" />
            <span className="text-xs tracking-wider text-ink-secondary uppercase">
              {GAMES_COPY.lovePointsLabel}:
            </span>
            <span className="font-display text-xl font-semibold text-warm-gold tabular-nums">
              {lovePoints}
            </span>
          </div>

          {activeGame !== 'hub' ? (
            <Button
              size="sm"
              variant="glass"
              leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
              onClick={() => {
                audioEngine.playSfx('pop');
                setActiveGame('hub');
              }}
            >
              {GAMES_COPY.backToHubLabel}
            </Button>
          ) : null}
        </div>
      </header>

      <Divider className="my-8" />

      {activeGame === 'hub' ? (
        <div className="grid gap-5 md:grid-cols-3">
          {GAMES_COPY.hubCards.map((card, idx) => {
            const Icon = GAME_ICONS[card.id];
            const bestText =
              card.id === 'memory'
                ? memoryBestMoves['4x4'] !== undefined
                  ? `${GAMES_COPY.bestLabels.memory} ${memoryBestMoves['4x4']}`
                  : GAMES_COPY.bestLabels.noneYet
                : card.id === 'quiz'
                  ? quizTitle
                    ? `${GAMES_COPY.bestLabels.quiz} ${quizBestScore} (${quizTitle})`
                    : GAMES_COPY.bestLabels.noneYet
                  : catcherHighScore > 0
                    ? `${GAMES_COPY.bestLabels.catcher} ${catcherHighScore}`
                    : GAMES_COPY.bestLabels.noneYet;

            return (
              <Reveal key={card.id} staggerIndex={idx}>
                <GlassCard tilt glow="gold" padding="lg" className="flex h-full flex-col justify-between">
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-warm-gold/35 bg-warm-gold/15 text-warm-gold">
                        <Icon className="h-5 w-5" />
                      </span>
                      <Sparkle size="sm" tone={idx === 1 ? 'blush' : idx === 2 ? 'blue' : 'gold'} />
                    </div>
                    <h2 className="font-display text-2xl font-semibold text-champagne">
                      {card.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {card.tagline}
                    </p>
                    <p className="mt-4 font-mono text-[11px] text-rose-gold">
                      {bestText}
                    </p>
                  </div>

                  <div className="mt-6">
                    <Button
                      variant="glow"
                      className="w-full"
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                      onClick={() => {
                        audioEngine.playSfx('chime');
                        setActiveGame(card.id);
                      }}
                    >
                      {card.ctaLabel}
                    </Button>
                  </div>
                </GlassCard>
              </Reveal>
            );
          })}
        </div>
      ) : null}

      {activeGame === 'memory' ? (
        <MemoryMatchGame onScorePoints={handlePointsEarned} />
      ) : null}

      {activeGame === 'quiz' ? (
        <KnowUsQuizGame onScorePoints={handlePointsEarned} />
      ) : null}

      {activeGame === 'catcher' ? (
        <HeartCatcherGame onScorePoints={handlePointsEarned} />
      ) : null}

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
