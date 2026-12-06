import type { MemoryGridSize } from '@/lib/progress';

export type MiniGameId = 'hub' | 'memory' | 'quiz' | 'catcher';

export interface GamesHubCardCopy {
  id: Exclude<MiniGameId, 'hub'>;
  title: string;
  tagline: string;
  ctaLabel: string;
}

export interface GamesCopy {
  chapterTitle: string;
  chapterSubtitle: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  lovePointsLabel: string;
  backToHubLabel: string;
  hubCards: readonly GamesHubCardCopy[];
  bestLabels: {
    memory: string;
    quiz: string;
    catcher: string;
    noneYet: string;
  };
  memory: {
    title: string;
    subtitle: string;
    difficulties: ReadonlyArray<{
      id: MemoryGridSize;
      label: string;
      cols: number;
      rows: number;
    }>;
    movesLabel: string;
    timeLabel: string;
    bestLabel: string;
    restartLabel: string;
    cardBackAria: string;
    winHeading: string;
    winSubheading: string;
    collageCaption: string;
  };
  catcher: {
    title: string;
    subtitle: string;
    durationSeconds: number;
    insideJokeHazardLabel: string;
    startCta: string;
    resumeCta: string;
    playAgainCta: string;
    pausedOverlayTitle: string;
    pausedOverlayBody: string;
    scoreLabel: string;
    comboLabel: string;
    highScoreLabel: string;
    timeLabel: string;
    controlsHint: string;
    tiltButtonLabel: string;
    tiltActiveLabel: string;
    endMessageTitle: string;
    endMessageBody: string;
  };
  nextChapterCtaPrefix: string;
  fallbackHomeCta: string;
}

export const GAMES_COPY: GamesCopy = {
  chapterTitle: 'Starlight Arcade',
  chapterSubtitle: 'Three small games stitched together with love points.',
  eyebrow: 'Chapter VI · Play Together',
  title: 'The Little Arcade',
  subtitle:
    'Play at your own pace, collect love points for later, and catch as many blue hearts as you can.',
  lovePointsLabel: 'Love Points',
  backToHubLabel: 'All games',
  hubCards: [
    {
      id: 'memory',
      title: 'Memory Match',
      tagline: 'Pair our favorite portraits to assemble a glowing birthday collage.',
      ctaLabel: 'Play Memory',
    },
    {
      id: 'quiz',
      title: 'How Well Do You Know Us?',
      tagline: 'Nine real questions about us — zero stress, maximum teasing.',
      ctaLabel: 'Start Quiz',
    },
    {
      id: 'catcher',
      title: 'Heart Catcher',
      tagline: 'Catch falling stars, treats, and blue hearts while dodging grumpy clouds.',
      ctaLabel: 'Play Arcade',
    },
  ],
  bestLabels: {
    memory: 'Best (4x4):',
    quiz: 'Best Quiz:',
    catcher: 'High Score:',
    noneYet: 'Not played yet',
  },
  memory: {
    title: 'Memory Match',
    subtitle: 'Tap cards to flip and pair our favorite frames.',
    difficulties: [
      { id: '4x3', label: 'Cozy 4×3', cols: 4, rows: 3 },
      { id: '4x4', label: 'Classic 4×4', cols: 4, rows: 4 },
      { id: '6x4', label: 'Master 6×4', cols: 6, rows: 4 },
    ],
    movesLabel: 'Moves',
    timeLabel: 'Time',
    bestLabel: 'Best',
    restartLabel: 'Shuffle new game',
    cardBackAria: 'Hidden memory card',
    winHeading: 'Every Memory Matched!',
    winSubheading: 'All our scattered moments gathered into one frame.',
    collageCaption: 'Love points added to your sky.',
  },
  catcher: {
    title: 'Heart Catcher',
    subtitle:
      'Catch blue hearts, stars, and gifts — dodge storm clouds and the sneaky Dumbass Tax!',
    durationSeconds: 50,
    insideJokeHazardLabel: 'Dumbass Tax',
    startCta: 'Start 50s Round',
    resumeCta: 'Resume',
    playAgainCta: 'Play Again',
    pausedOverlayTitle: 'Paused while away',
    pausedOverlayBody: 'Tap resume whenever you are ready to keep catching stars.',
    scoreLabel: 'Score',
    comboLabel: 'Combo',
    highScoreLabel: 'Best',
    timeLabel: 'Left',
    controlsHint: 'Drag across the sky, tilt phone, or use ← / → arrow keys',
    tiltButtonLabel: 'Enable phone tilt',
    tiltActiveLabel: 'Tilt control active',
    endMessageTitle: 'Round Complete, Potato! 💙',
    endMessageBody:
      'Whether you caught every star or tripped over every storm cloud, you still get unlimited hugs and treats from your carrot.',
  },
  nextChapterCtaPrefix: 'Continue to',
  fallbackHomeCta: 'Return to our sky',
};
