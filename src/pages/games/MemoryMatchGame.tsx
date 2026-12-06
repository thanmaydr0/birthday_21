import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, Trophy } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, GlassCard, SmartImage, Sparkle } from '@/components/ui';
import { GAMES_COPY } from '@/content/games';
import type { CuratedPhoto } from '@/content/photos.types';
import { usePhotos, useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';
import { launchConfettiCannons } from '@/lib/celebration';
import { cn } from '@/lib/cn';
import { preloadPhotos } from '@/lib/preloadPhotos';
import { type MemoryGridSize, useProgress } from '@/lib/progress';

interface MemoryCard {
  uid: string;
  photo: CuratedPhoto;
  matched: boolean;
}

function shuffleCards(list: MemoryCard[]): MemoryCard[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    const swap = copy[j];
    if (tmp && swap) {
      copy[i] = swap;
      copy[j] = tmp;
    }
  }
  return copy;
}

function createDeck(pool: readonly CuratedPhoto[], pairCount: number): MemoryCard[] {
  const chosen = pool.slice(0, pairCount);
  const doubled: MemoryCard[] = [];
  chosen.forEach((photo, idx) => {
    doubled.push({ uid: `${photo.id}-a-${idx}`, photo, matched: false });
    doubled.push({ uid: `${photo.id}-b-${idx}`, photo, matched: false });
  });
  return shuffleCards(doubled);
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Curated photo Memory Match game with 3 grid sizes, captions on match, and collage celebration.
 */
export function MemoryMatchGame({
  onScorePoints,
}: {
  onScorePoints: (pts: number) => void;
}) {
  const photosApi = usePhotos();
  const reducedMotion = useReducedMotion();
  const memoryBestMoves = useProgress((s) => s.memoryBestMoves);
  const recordMemoryWin = useProgress((s) => s.recordMemoryWin);

  const pool = useMemo(() => {
    const primary = photosApi.memoryGame();
    return primary.length >= 12 ? primary : photosApi.all();
  }, [photosApi]);

  const [size, setSize] = useState<MemoryGridSize>('4x3');
  const difficulty =
    GAMES_COPY.memory.difficulties.find((d) => d.id === size) ??
    GAMES_COPY.memory.difficulties[0];
  const pairCount = difficulty ? (difficulty.cols * difficulty.rows) / 2 : 6;

  const [cards, setCards] = useState<MemoryCard[]>(() => createDeck(pool, 6));
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [won, setWon] = useState(false);
  const [lastCaption, setLastCaption] = useState<string | null>(null);
  const lockBoardRef = useRef(false);
  const matchTimerRef = useRef<number | null>(null);

  const startNewRound = useCallback(
    (targetSize: MemoryGridSize) => {
      if (matchTimerRef.current !== null) window.clearTimeout(matchTimerRef.current);
      lockBoardRef.current = false;
      const diff =
        GAMES_COPY.memory.difficulties.find((d) => d.id === targetSize) ??
        GAMES_COPY.memory.difficulties[0];
      const pairs = diff ? (diff.cols * diff.rows) / 2 : 6;
      const nextDeck = createDeck(pool, pairs);
      setSize(targetSize);
      setCards(nextDeck);
      setFlippedIndices([]);
      setMoves(0);
      setElapsedSec(0);
      setWon(false);
      setLastCaption(null);
      void preloadPhotos(
        pool.slice(0, pairs).map((p) => p.id),
        480,
      );
    },
    [pool],
  );

  // Preload initial deck thumbnails
  useEffect(() => {
    void preloadPhotos(
      pool.slice(0, 12).map((p) => p.id),
      480,
    );
    return () => {
      if (matchTimerRef.current !== null) window.clearTimeout(matchTimerRef.current);
    };
  }, [pool]);

  // Live timer pausing automatically when tab is hidden
  useEffect(() => {
    if (won || moves === 0) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setElapsedSec((prev) => prev + 1);
      }
    }, 1000);
    return () => {
      window.clearInterval(timer);
    };
  }, [moves, won]);

  const handleCardClick = (index: number) => {
    const clicked = cards[index];
    if (
      !clicked ||
      lockBoardRef.current ||
      clicked.matched ||
      flippedIndices.includes(index) ||
      won
    ) {
      return;
    }

    audioEngine.start();
    audioEngine.playSfx('pop');

    const nextFlipped = [...flippedIndices, index];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      const firstIdx = nextFlipped[0];
      const secondIdx = nextFlipped[1];
      if (firstIdx === undefined || secondIdx === undefined) return;
      const firstCard = cards[firstIdx];
      const secondCard = cards[secondIdx];
      if (!firstCard || !secondCard) return;

      const nextMoves = moves + 1;
      setMoves(nextMoves);
      lockBoardRef.current = true;

      if (firstCard.photo.id === secondCard.photo.id) {
        audioEngine.playSfx('chime');
        setLastCaption(firstCard.photo.caption);

        matchTimerRef.current = window.setTimeout(() => {
          setCards((prev) => {
            const updated = prev.map((c, idx) =>
              idx === firstIdx || idx === secondIdx ? { ...c, matched: true } : c,
            );
            const allMatched = updated.every((c) => c.matched);
            if (allMatched) {
              const reward = pairCount * 4;
              setWon(true);
              recordMemoryWin(size, nextMoves, reward);
              onScorePoints(reward);
              launchConfettiCannons(reducedMotion);
              audioEngine.playSfx('sparkle');
            }
            return updated;
          });
          setFlippedIndices([]);
          lockBoardRef.current = false;
        }, 360);
      } else {
        matchTimerRef.current = window.setTimeout(() => {
          setFlippedIndices([]);
          lockBoardRef.current = false;
        }, 780);
      }
    }
  };

  const uniqueMatchedPhotos = useMemo(() => {
    const seen = new Set<string>();
    const list: CuratedPhoto[] = [];
    for (const c of cards) {
      if (c.matched && !seen.has(c.photo.id)) {
        seen.add(c.photo.id);
        list.push(c.photo);
      }
    }
    return list;
  }, [cards]);

  const bestForSize = memoryBestMoves[size];

  return (
    <div className="space-y-6">
      {/* Header & Difficulty Selector */}
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div>
          <h2 className="font-display text-3xl font-semibold text-champagne">
            {GAMES_COPY.memory.title}
          </h2>
          <p className="text-xs text-ink-secondary sm:text-sm">
            {GAMES_COPY.memory.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {GAMES_COPY.memory.difficulties.map((diff) => (
            <Button
              key={diff.id}
              size="sm"
              variant={size === diff.id ? 'glow' : 'glass'}
              onClick={() => startNewRound(diff.id)}
            >
              {diff.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Stats Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-champagne/15 bg-deep-plum/60 px-4 py-3 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
          <span className="font-mono text-champagne">
            {GAMES_COPY.memory.movesLabel}: <strong className="text-warm-gold">{moves}</strong>
          </span>
          <span className="font-mono text-champagne">
            {GAMES_COPY.memory.timeLabel}:{' '}
            <strong className="text-warm-gold">{formatSeconds(elapsedSec)}</strong>
          </span>
          {bestForSize !== undefined ? (
            <span className="font-mono text-rose-gold">
              {GAMES_COPY.memory.bestLabel}: {bestForSize}
            </span>
          ) : null}
        </div>

        <Button
          size="sm"
          variant="ghost"
          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          onClick={() => startNewRound(size)}
        >
          {GAMES_COPY.memory.restartLabel}
        </Button>
      </div>

      {/* Match Caption Toast */}
      <AnimatePresence mode="wait">
        {lastCaption && !won ? (
          <motion.p
            key={lastCaption}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="font-hand text-center text-2xl text-rose-gold"
          >
            “{lastCaption}”
          </motion.p>
        ) : null}
      </AnimatePresence>

      {/* Card Grid OR Final Photo Collage */}
      {won ? (
        <GlassCard glow="gold" padding="lg" className="text-center">
          <Trophy className="mx-auto mb-2 h-8 w-8 text-warm-gold" />
          <h3 className="font-display text-3xl font-semibold text-champagne">
            {GAMES_COPY.memory.winHeading}
          </h3>
          <p className="mt-1 text-sm text-ink-secondary">
            {GAMES_COPY.memory.winSubheading} ({moves} {GAMES_COPY.memory.movesLabel} ·{' '}
            {formatSeconds(elapsedSec)})
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
            {uniqueMatchedPhotos.map((photo, idx) => (
              <motion.div
                key={photo.id}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: reducedMotion ? 0 : idx * 0.05 }}
                className="overflow-hidden rounded-xl border border-warm-gold/40 shadow-sm"
              >
                <SmartImage photo={photo} aspectRatio={1} sizes="160px" className="w-full" />
              </motion.div>
            ))}
          </div>

          <p className="mt-4 text-xs text-warm-gold">
            +{pairCount * 4} {GAMES_COPY.lovePointsLabel} · {GAMES_COPY.memory.collageCaption}
          </p>

          <div className="mt-5 flex justify-center">
            <Button variant="glow" onClick={() => startNewRound(size)}>
              {GAMES_COPY.memory.restartLabel}
            </Button>
          </div>
        </GlassCard>
      ) : (
        <div
          className={cn(
            'mx-auto grid gap-2.5 sm:gap-3.5',
            size === '6x4'
              ? 'max-w-3xl grid-cols-4 sm:grid-cols-6'
              : 'max-w-2xl grid-cols-3 sm:grid-cols-4',
          )}
        >
          {cards.map((card, idx) => {
            const isFaceUp = card.matched || flippedIndices.includes(idx);
            return (
              <button
                key={card.uid}
                type="button"
                aria-label={
                  isFaceUp ? card.photo.caption : GAMES_COPY.memory.cardBackAria
                }
                disabled={isFaceUp}
                onClick={() => handleCardClick(idx)}
                style={{ perspective: 900 }}
                className="relative aspect-square w-full cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-warm-gold"
              >
                <motion.div
                  animate={{ rotateY: isFaceUp ? 180 : 0 }}
                  transition={{ duration: reducedMotion ? 0.01 : 0.42, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className="relative h-full w-full"
                >
                  {/* Card Back */}
                  <span
                    style={{ backfaceVisibility: 'hidden' }}
                    className="absolute inset-0 flex items-center justify-center rounded-2xl border border-champagne/25 bg-gradient-to-br from-indigo/80 via-deep-plum/90 to-midnight shadow-glass transition-colors hover:border-warm-gold/55"
                  >
                    <Sparkle size="md" tone="gold" />
                  </span>

                  {/* Card Front Photo */}
                  <span
                    style={{
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                    className={cn(
                      'absolute inset-0 overflow-hidden rounded-2xl border-2',
                      card.matched ? 'border-warm-gold shadow-glow-gold' : 'border-champagne/35',
                    )}
                  >
                    <SmartImage
                      photo={card.photo}
                      aspectRatio={1}
                      sizes="(max-width: 640px) 25vw, 150px"
                      className="h-full w-full"
                    />
                  </span>
                </motion.div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
