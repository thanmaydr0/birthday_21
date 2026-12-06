export type FinaleActId = 'constellations' | 'mosaic' | 'fireworks' | 'message';

export interface FinaleCopy {
  chapterTitle: string;
  chapterSubtitle: string;
  eyebrow: string;
  controls: {
    playLabel: string;
    pauseLabel: string;
    replayLabel: string;
    skipLabel: string;
    backToStarsLabel: string;
  };
  acts: Record<
    FinaleActId,
    {
      label: string;
      caption: string;
    }
  >;
  mosaicFallbackNote: string;
  closing: {
    headlinePrefix: string;
    lines: readonly string[];
    languagePhrase: string;
    signature: string;
    wishHeading: string;
    wishPlaceholder: string;
    wishSaveButton: string;
    wishSavedNotePrefix: string;
    keepsakeButton: string;
    keepsakeSublabel: string;
    keepsakeToastTitle: string;
    keepsakeToastBody: string;
  };
  poster: {
    topOverline: string;
    title: string;
    subtitle: string;
    starChartLabel: string;
    coupleDateLine: string;
    coordsLine: string;
    footerLine: string;
    filename: string;
  };
}

export const FINALE_COPY: FinaleCopy = {
  chapterTitle: 'The Last Star',
  chapterSubtitle: 'Every memory in one constellation, written only for twenty-one',
  eyebrow: 'December 7 · Finale',
  controls: {
    playLabel: 'Resume',
    pauseLabel: 'Pause',
    replayLabel: 'Replay',
    skipLabel: 'Skip to wish',
    backToStarsLabel: 'Back to the stars',
  },
  acts: {
    constellations: {
      label: 'I · Every Sky Aligning',
      caption: 'Watch every chapter you walked through link into one quiet sky.',
    },
    mosaic: {
      label: 'II · Star Dust Into Us',
      caption: 'Every frame I kept of you pulling together into my favorite shape.',
    },
    fireworks: {
      label: 'III · Twenty-One',
      caption: 'Make room above the skyline, potato—this night belongs to you.',
    },
    message: {
      label: 'IV · Forever Written',
      caption: 'For the girl who turned ordinary college days into home.',
    },
  },
  mosaicFallbackNote: 'Forty frames folded into one glowing blue-and-gold heart',
  closing: {
    headlinePrefix: 'Happy Birthday,',
    lines: [
      'Twenty-one looks softly radiant on you—still quick with a joke, still brilliant, still the person I want beside me on every ordinary evening.',
      'From college friends to our aquarium date in two days, straight toward Switzerland snow and a real apartment key in Japan… I am going to marry you one day.',
      'Happy birthday to my favorite potato in every possible universe.',
    ],
    languagePhrase: 'love u dumbass 💙',
    signature: '— always your carrot (Thanmay)',
    wishHeading: 'Make a wish for our next year',
    wishPlaceholder: 'Write a secret wish for year twenty-one & beyond…',
    wishSaveButton: 'Seal wish in the stars',
    wishSavedNotePrefix: 'Kept safely in our sky:',
    keepsakeButton: 'Download Sky Keepsake (PNG)',
    keepsakeSublabel: 'A printable midnight star map dated 7 December 2026',
    keepsakeToastTitle: 'Keepsake saved',
    keepsakeToastBody: 'Your 7 December star-map poster has finished downloading.',
  },
  poster: {
    topOverline: 'THE SKY ON 7 DECEMBER 2026',
    title: 'For Neha · Twenty-One',
    subtitle: 'WRITTEN IN THE STARS',
    starChartLabel: 'CONSTELLATION · CARROT & POTATO',
    coupleDateLine: 'US SINCE 21 JANUARY 2026  ·  BLUE HEARTS ALWAYS 💙',
    coordsLine: 'COLLEGE → AQUARIUM → SWITZERLAND → JAPAN',
    footerLine: 'CRAFTED BY THANMAY WITH LOVE  ·  EXPIRES NEVER',
    filename: 'written-in-the-stars-neha-21.png',
  },
};
