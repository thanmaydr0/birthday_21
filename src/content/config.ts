export interface FeatureFlags {
  enable3DScenes: boolean;
  enableBloomPostprocessing: boolean;
  enableAudio: boolean;
  enableMicroInteractions: boolean;
  enableSecretChapter: boolean;
}

export interface SiteConfig {
  title: string;
  subtitle: string;
  herName: string;
  herNickname: string;
  herPlayfulName: string;
  myName: string;
  myNickname: string;
  ageTurning: number;
  startDate: string;
  birthdayDate: string;
  /** Local ISO timestamp (no trailing Z) when the gift unlocks */
  unlockAt: string;
  /** Set to false if you want the countdown gate enforced before unlockAt */
  forceUnlock: boolean;
  signaturePhrase: string;
  howWeMetSummary: string;
  oneThingToHear: string;
  favorites: {
    foods: readonly string[];
    colors: readonly string[];
    emojiSignature: string;
    hobbies: readonly string[];
  };
  dreams: readonly string[];
  toneMix: {
    playful: number;
    tender: number;
    poetic: number;
  };
  features: FeatureFlags;
}

export const SITE_CONFIG: SiteConfig = {
  title: 'Written in the Stars',
  subtitle: 'Twenty-one orbits around the sun, and a sky that starts with you.',
  herName: 'Neha',
  herNickname: 'potato',
  herPlayfulName: 'dumbass',
  myName: 'Thanmay',
  myNickname: 'carrot',
  ageTurning: 21,
  startDate: '2026-01-21',
  birthdayDate: '2026-12-07',
  unlockAt: '2026-12-07T00:00:00',
  forceUnlock: true,
  signaturePhrase: 'love u dumbass',
  howWeMetSummary:
    'We met in college and slowly turned from friends into something I never want to let go of.',
  oneThingToHear: 'I am going to marry you one day.',
  favorites: {
    foods: ['Momos', 'Donuts', 'Kinder Joy', 'KitKat'],
    colors: ['Blue'],
    emojiSignature: '💙',
    hobbies: ['Crocheting'],
  },
  dreams: ['Visiting Switzerland together', 'Living in Japan'],
  toneMix: {
    playful: 30,
    tender: 40,
    poetic: 30,
  },
  features: {
    enable3DScenes: true,
    enableBloomPostprocessing: true,
    enableAudio: true,
    enableMicroInteractions: true,
    enableSecretChapter: true,
  },
};

export interface AppShellCopy {
  skipToContent: string;
  loadingStarlight: string;
  navLabel: string;
  aria: {
    closeDialog: string;
    dismissNotification: string;
    dragHandle: string;
  };
  notFound: {
    code: string;
    title: string;
    message: string;
    secondaryNote: string;
    astronautAlt: string;
    returnHomeCta: string;
  };
}

export const APP_SHELL_COPY: AppShellCopy = {
  skipToContent: 'Skip to the story',
  loadingStarlight: 'Gathering starlight…',
  navLabel: 'Chapter constellation navigation',
  aria: {
    closeDialog: 'Close',
    dismissNotification: 'Dismiss notification',
    dragHandle: 'Drag down to close',
  },
  notFound: {
    code: '404 · Deep Orbit',
    title: 'Lost in space',
    message:
      'You drifted past the edge of our map, potato. Even out here past the last comet, carrot still knows where to find you.',
    secondaryNote: 'Follow the warm starlight back toward the sky I built for twenty-one.',
    astronautAlt: 'Little floating astronaut-heart drifting gently among the stars',
    returnHomeCta: 'Fly back to our sky',
  },
};
