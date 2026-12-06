import type { ChapterMood } from '@/lib/mood';

export interface UniverseCopy {
  loader: {
    heading: string;
    stages: {
      fonts: string;
      starlight: string;
      sound: string;
      ready: string;
    };
  };
  errorBoundary: {
    eyebrow: string;
    title: string;
    message: string;
    reloadCta: string;
  };
  audio: {
    playLabel: string;
    muteLabel: string;
    unmuteLabel: string;
    ambientTitle: string;
    ambientSubtitle: string;
    duckedLabel: string;
  };
  navigation: {
    brandLabel: string;
    mapButtonLabel: string;
    mapShortLabel: string;
    mapTitle: string;
    mapSubtitle: string;
    closeMapLabel: string;
    chaptersVisitedLabel: string;
    visitedBadge: string;
    unvisitedBadge: string;
    openChapterCta: string;
    emptyConstellationMessage: string;
    motionPromptLabel: string;
  };
  transition: {
    chapterPrefix: string;
  };
  secrets: {
    discoveredToastTitle: string;
    pointsSuffix: string;
  };
}

export const UNIVERSE_COPY: UniverseCopy = {
  loader: {
    heading: 'Aligning the stars…',
    stages: {
      fonts: 'Setting the ink',
      starlight: 'Gathering memories',
      sound: 'Tuning the night sky',
      ready: 'Ready for you, potato',
    },
  },
  errorBoundary: {
    eyebrow: 'A small stardust hiccup',
    title: 'The stars got shy',
    message:
      'Something drifted out of orbit for a second. Tap below and I will bring the whole sky right back for you.',
    reloadCta: 'Tap to reload',
  },
  audio: {
    playLabel: 'Start night-sky audio',
    muteLabel: 'Mute audio',
    unmuteLabel: 'Unmute audio',
    ambientTitle: 'Lydian Night Sky',
    ambientSubtitle: 'Procedural ambient score',
    duckedLabel: 'Softened for media',
  },
  navigation: {
    brandLabel: 'Written in the Stars',
    mapButtonLabel: 'Constellation Map',
    mapShortLabel: 'Map',
    mapTitle: 'Sky Chart',
    mapSubtitle: 'Every star on this map opens a chapter I wrote for you.',
    closeMapLabel: 'Close sky chart',
    chaptersVisitedLabel: 'Chapters visited',
    visitedBadge: 'Visited',
    unvisitedBadge: 'Waiting',
    openChapterCta: 'Open chapter',
    emptyConstellationMessage:
      'Constellations appear here automatically as chapters come online.',
    motionPromptLabel: 'Tilt sky with phone',
  },
  transition: {
    chapterPrefix: 'Chapter',
  },
  secrets: {
    discoveredToastTitle: 'Hidden Star Found',
    pointsSuffix: 'love points',
  },
};

export interface LabPresetMood {
  id: string;
  label: string;
  mood: ChapterMood;
}

export interface GlobalLabCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  moodSectionTitle: string;
  qualitySectionTitle: string;
  audioSectionTitle: string;
  transitionSectionTitle: string;
  secretSectionTitle: string;
  scrollSectionTitle: string;
  scrollSectionBody: string;
  routes: {
    labHome: string;
    alphaTitle: string;
    alphaSubtitle: string;
    betaTitle: string;
    betaSubtitle: string;
    goAlpha: string;
    goBeta: string;
    backToLab: string;
  };
  audioActions: {
    toggleAudio: string;
    toggleDuck: string;
    sfxLabels: ReadonlyArray<{
      id: 'chime' | 'whoosh' | 'pop' | 'sparkle' | 'paper' | 'puff';
      label: string;
    }>;
  };
  secretButtonLabel: string;
  qualityLabels: {
    tier: string;
    fps: string;
    webgl: string;
    bloom: string;
    stars: string;
    progressPoints: string;
    visitedCount: string;
  };
  moods: readonly LabPresetMood[];
}

export const GLOBAL_LAB_COPY: GlobalLabCopy = {
  eyebrow: 'Universe Engine · Dev Lab',
  title: 'Global Cosmos Lab',
  subtitle:
    'Live playground for the 3D starfield backdrop, adaptive quality, procedural audio, aurora transitions, and navigation.',
  moodSectionTitle: '1. Backdrop Mood Lerp',
  qualitySectionTitle: '2. Adaptive Quality & Progress',
  audioSectionTitle: '3. Procedural Audio & UI SFX',
  transitionSectionTitle: '4. Cinematic Aurora Transitions',
  secretSectionTitle: '5. Secret Registry & Love Points',
  scrollSectionTitle: '6. Lenis + ScrollTrigger Smooth Scroll',
  scrollSectionBody:
    'Scroll smoothly past this panel to verify GSAP ScrollTrigger scrub progress driven cleanly through Lenis.',
  routes: {
    labHome: 'Back to Cosmos Lab',
    alphaTitle: 'Orion Drift',
    alphaSubtitle: 'First dummy route testing the aurora curtain and rose-nebula sky shift.',
    betaTitle: 'Sapphire Tide',
    betaSubtitle: 'Second dummy route testing blue-heart starlight and smooth scroll reset.',
    goAlpha: 'Travel to Orion Drift',
    goBeta: 'Travel to Sapphire Tide',
    backToLab: 'Return to Lab',
  },
  audioActions: {
    toggleAudio: 'Toggle Sound',
    toggleDuck: 'Simulate Voice Ducking',
    sfxLabels: [
      { id: 'chime', label: 'Star Chime' },
      { id: 'whoosh', label: 'Page Whoosh' },
      { id: 'pop', label: 'Soft Pop' },
      { id: 'sparkle', label: 'Sparkle' },
      { id: 'paper', label: 'Paper Rustle' },
      { id: 'puff', label: 'Candle Puff' },
    ],
  },
  secretButtonLabel: 'Trigger Lab Secret Star',
  qualityLabels: {
    tier: 'Tier',
    fps: 'Live FPS',
    webgl: 'WebGL',
    bloom: 'Bloom',
    stars: 'Stars',
    progressPoints: 'Love Points',
    visitedCount: 'Chapters Visited',
  },
  moods: [
    {
      id: 'midnight',
      label: 'Midnight Gold',
      mood: {
        bgStart: '#0A0614',
        bgMid: '#1B1030',
        bgEnd: '#2A1B5C',
        accent: '#F2C879',
        secondary: '#E8A0A8',
        glow: 'rgba(242, 200, 121, 0.28)',
        nebula: 'rgba(255, 95, 162, 0.16)',
      },
    },
    {
      id: 'aurora-rose',
      label: 'Aurora Rose',
      mood: {
        bgStart: '#120618',
        bgMid: '#281038',
        bgEnd: '#441952',
        accent: '#FF5FA2',
        secondary: '#F7CFD3',
        glow: 'rgba(255, 95, 162, 0.34)',
        nebula: 'rgba(232, 160, 168, 0.25)',
      },
    },
    {
      id: 'blue-heart',
      label: 'Blue Heart',
      mood: {
        bgStart: '#050B1C',
        bgMid: '#0F1E46',
        bgEnd: '#1C316E',
        accent: '#7DD3FC',
        secondary: '#B9A6FF',
        glow: 'rgba(125, 211, 252, 0.3)',
        nebula: 'rgba(185, 166, 255, 0.22)',
      },
    },
    {
      id: 'champagne-eve',
      label: 'Champagne Dusk',
      mood: {
        bgStart: '#140A18',
        bgMid: '#28172E',
        bgEnd: '#3E2240',
        accent: '#F6E3C5',
        secondary: '#F2C879',
        glow: 'rgba(246, 227, 197, 0.28)',
        nebula: 'rgba(242, 200, 121, 0.2)',
      },
    },
  ],
};
