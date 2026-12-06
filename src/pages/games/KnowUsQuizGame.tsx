import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Button, GlassCard, ProgressRing, Sparkle } from '@/components/ui';
import { GAMES_COPY } from '@/content/games';
import { QUIZ_COPY, type QuizOption } from '@/content/quiz';
import { useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';
import { launchConfettiCannons } from '@/lib/celebration';
import { cn } from '@/lib/cn';
import { useProgress } from '@/lib/progress';

/**
 * Nine-question "How well do you know us?" quiz with witty non-punitive feedback and earned titles.
 */
export function KnowUsQuizGame({
  onScorePoints,
}: {
  onScorePoints: (pts: number) => void;
}) {
  const reducedMotion = useReducedMotion();
  const recordQuizFinish = useProgress((s) => s.recordQuizFinish);

  const questions = QUIZ_COPY.questions;
  const [step, setStep] = useState(0);
  const [pickedOption, setPickedOption] = useState<QuizOption | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentQ = questions[step] ?? questions[0];

  const handleChoose = (option: QuizOption) => {
    if (pickedOption) return;
    audioEngine.start();
    audioEngine.playSfx(option.isMatch ? 'chime' : 'pop');
    setPickedOption(option);
    if (option.isMatch) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (step >= questions.length - 1) {
      const tier =
        QUIZ_COPY.resultTiers.find((t) => score >= t.minScore) ??
        QUIZ_COPY.resultTiers[QUIZ_COPY.resultTiers.length - 1];
      const earned = Math.max(15, score * 6);
      recordQuizFinish(score, tier?.title ?? '', earned);
      onScorePoints(earned);
      setFinished(true);
      launchConfettiCannons(reducedMotion);
      audioEngine.playSfx('sparkle');
      return;
    }
    setPickedOption(null);
    setStep((prev) => prev + 1);
  };

  const resetQuiz = () => {
    setStep(0);
    setPickedOption(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    const tier =
      QUIZ_COPY.resultTiers.find((t) => score >= t.minScore) ??
      QUIZ_COPY.resultTiers[QUIZ_COPY.resultTiers.length - 1];
    const earned = Math.max(15, score * 6);

    return (
      <GlassCard glow="gold" padding="lg" className="mx-auto max-w-xl text-center">
        <Sparkles className="mx-auto mb-3 h-8 w-8 text-warm-gold" />
        <p className="text-xs tracking-[0.2em] text-warm-gold uppercase">
          {QUIZ_COPY.scoreLabel}: {score} / {questions.length}
        </p>
        <h2 className="font-display mt-2 text-3xl font-semibold text-champagne sm:text-4xl">
          {tier?.title}
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-secondary sm:text-base">
          {tier?.message}
        </p>
        <p className="mt-4 font-mono text-xs text-rose-gold">
          +{earned} {QUIZ_COPY.pointsEarnedLabel}
        </p>

        <div className="mt-6 flex justify-center">
          <Button
            variant="glow"
            leftIcon={<RotateCcw className="h-4 w-4" />}
            onClick={resetQuiz}
          >
            {QUIZ_COPY.retryButton}
          </Button>
        </div>
      </GlassCard>
    );
  }

  if (!currentQ) return null;

  const progressPct = Math.round(((step + (pickedOption ? 1 : 0)) / questions.length) * 100);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-champagne">
            {QUIZ_COPY.title}
          </h2>
          <p className="text-xs text-ink-secondary sm:text-sm">
            {QUIZ_COPY.subtitle}
          </p>
        </div>
        <ProgressRing
          value={progressPct}
          size={52}
          strokeWidth={4}
          label={`${step + 1} / ${questions.length}`}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQ.id}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -18 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <GlassCard padding="lg">
            <div className="mb-3 flex items-center gap-2 text-xs tracking-[0.2em] text-warm-gold uppercase">
              <Sparkle size="xs" tone="gold" />
              <span>
                {QUIZ_COPY.questionPrefix} {step + 1} / {questions.length}
              </span>
            </div>

            <h3 className="font-display text-2xl font-semibold text-champagne sm:text-3xl">
              {currentQ.prompt}
            </h3>

            <div className="mt-6 space-y-3">
              {currentQ.options.map((opt) => {
                const isSelected = pickedOption?.id === opt.id;
                const revealMatch = Boolean(pickedOption) && opt.isMatch;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(pickedOption)}
                    onClick={() => handleChoose(opt)}
                    className={cn(
                      'flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 text-left text-sm transition-all sm:text-base',
                      'disabled:cursor-default',
                      revealMatch
                        ? 'border-warm-gold bg-warm-gold/18 text-champagne shadow-glow-gold'
                        : isSelected
                          ? 'border-rose-gold/65 bg-rose-gold/18 text-blush'
                          : 'border-champagne/18 bg-midnight/50 text-ink-secondary hover:border-champagne/40 hover:text-champagne',
                    )}
                  >
                    <span>{opt.label}</span>
                    {revealMatch ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-warm-gold" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {pickedOption ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-champagne/15 bg-midnight/55 p-4 sm:flex-row"
              >
                <p className="font-hand text-xl text-rose-gold sm:text-2xl">
                  {pickedOption.feedback}
                </p>
                <Button
                  variant="glow"
                  size="sm"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  onClick={handleNext}
                  className="shrink-0"
                >
                  {step >= questions.length - 1
                    ? QUIZ_COPY.finishButton
                    : QUIZ_COPY.nextButton}
                </Button>
              </motion.div>
            ) : null}
          </GlassCard>
        </motion.div>
      </AnimatePresence>

      <p className="text-center text-xs text-ink-muted">
        {GAMES_COPY.lovePointsLabel}: +{Math.max(0, score * 6)}
      </p>
    </div>
  );
}
