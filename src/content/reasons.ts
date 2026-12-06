export type ReasonCategory = 'tiny' | 'big' | 'funny';

export interface ReasonEntry {
  id: string;
  category: ReasonCategory;
  text: string;
  /** Marked true when extrapolated warmly rather than drawn from a literal fact on the Personalization Sheet */
  isGuess?: boolean;
}

export interface ReasonsCopy {
  chapterTitle: string;
  chapterSubtitle: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  counterTemplate: {
    of: string;
    found: string;
  };
  categories: Record<ReasonCategory, string>;
  controls: {
    rollRandom: string;
    rollAgain: string;
    enableShake: string;
    shakeReadyHint: string;
    jarModeLabel: string;
    stackModeLabel: string;
    tapJarHint: string;
    tapStackHint: string;
    openFinalCta: string;
  };
  noteCard: {
    emptyTitle: string;
    emptyPrompt: string;
    reasonPrefix: string;
    signature: string;
  };
  finalMoment: {
    dialogTitle: string;
    eyebrow: string;
    heading: string;
    paragraphs: readonly string[];
    vowLine: string;
    signature: string;
    closeLabel: string;
  };
  nextChapterCtaPrefix: string;
  fallbackHomeCta: string;
}

export const REASONS_LIST: readonly ReasonEntry[] = [
  // TINY THINGS (10)
  {
    id: 'tiny-1',
    category: 'tiny',
    text: 'I love how blue hearts immediately remind me of you before I even read the rest of a message.',
  },
  {
    id: 'tiny-2',
    category: 'tiny',
    text: 'I love watching your hands stay busy crocheting little loops while you talk about everything on your mind.',
  },
  {
    id: 'tiny-3',
    category: 'tiny',
    text: 'I love the happy way you look at a plate of momos like nothing else in the room could possibly compete.',
  },
  {
    id: 'tiny-4',
    category: 'tiny',
    text: 'I love how a single KitKat or Kinder Joy can flip your entire mood around in ten seconds flat.',
  },
  {
    id: 'tiny-5',
    category: 'tiny',
    text: 'I love the way you look extra cute in blue without even realizing I notice it every single time.',
  },
  {
    id: 'tiny-6',
    category: 'tiny',
    text: 'I love how your voice sounds when you call me carrot like it is the most natural name in the world.',
  },
  {
    id: 'tiny-7',
    category: 'tiny',
    text: 'I love the tiny pause right before you burst out laughing at something mid-sentence.',
    isGuess: true,
  },
  {
    id: 'tiny-8',
    category: 'tiny',
    text: 'I love how even grabbing donuts together turns into the best half-hour of my week.',
  },
  {
    id: 'tiny-9',
    category: 'tiny',
    text: 'I love how you never pretend to be cool or distant when you are excited about something.',
  },
  {
    id: 'tiny-10',
    category: 'tiny',
    text: 'I love how walking nowhere in particular beside you always feels better than any actual plan.',
    isGuess: true,
  },

  // BIG THINGS (10)
  {
    id: 'big-1',
    category: 'big',
    text: 'I love how smart you are — the way your mind catches things fast and makes every conversation sharper.',
  },
  {
    id: 'big-2',
    category: 'big',
    text: 'I love that we started as friends in college, so loving you now feels effortless and deeply real.',
  },
  {
    id: 'big-3',
    category: 'big',
    text: 'I love that no matter how long we spend together, leaving at the end of the day always feels too early.',
  },
  {
    id: 'big-4',
    category: 'big',
    text: 'I love how safe it feels to be completely unfiltered around you without putting on any act.',
    isGuess: true,
  },
  {
    id: 'big-5',
    category: 'big',
    text: 'I love that when I picture future places like Switzerland or Japan, you are automatically standing right next to me.',
  },
  {
    id: 'big-6',
    category: 'big',
    text: 'I love how warm and tender you are underneath all the teasing — you make me want to be gentler too.',
    isGuess: true,
  },
  {
    id: 'big-7',
    category: 'big',
    text: 'I love how much brighter my own birthday became simply because you were there celebrating it with me.',
  },
  {
    id: 'big-8',
    category: 'big',
    text: 'I love that you care deeply enough to pour hours of patience into things you make by hand.',
  },
  {
    id: 'big-9',
    category: 'big',
    text: 'I love that every version of my future makes more sense with you in it than without you.',
  },
  {
    id: 'big-10',
    category: 'big',
    text: 'I love you enough to know, quietly and without hesitation, that I want to marry you one day.',
  },

  // FUNNY THINGS (10)
  {
    id: 'funny-1',
    category: 'funny',
    text: 'I love that "love u dumbass" has basically become our most romantic sentence.',
  },
  {
    id: 'funny-2',
    category: 'funny',
    text: 'I love your pure, uncontainable chaotic energy that refuses to let any day stay boring.',
  },
  {
    id: 'funny-3',
    category: 'funny',
    text: 'I love how calling you potato never gets old, even when you pretend to complain about it.',
  },
  {
    id: 'funny-4',
    category: 'funny',
    text: 'I love how funny you are without even rehearsing a joke — half the time it is just your timing.',
  },
  {
    id: 'funny-5',
    category: 'funny',
    text: 'I love that you are somehow the smartest person in the room and my favorite dumbass at the exact same time.',
  },
  {
    id: 'funny-6',
    category: 'funny',
    text: 'I love that bribe-level snacks like Kinder Joy and KitKat still hold maximum negotiating power over you.',
  },
  {
    id: 'funny-7',
    category: 'funny',
    text: 'I love your dramatic reactions whenever I tease you just a tiny bit too accurately.',
    isGuess: true,
  },
  {
    id: 'funny-8',
    category: 'funny',
    text: 'I love how playful you get the moment you have even a shred of extra energy.',
  },
  {
    id: 'funny-9',
    category: 'funny',
    text: 'I love that we have whole inside jokes built out of root vegetables and ridiculous nicknames.',
  },
  {
    id: 'funny-10',
    category: 'funny',
    text: 'I love that being cute and slightly menacing is somehow your default personality setting.',
  },
];

export const REASONS_COPY: ReasonsCopy = {
  chapterTitle: 'Reasons I Love You',
  chapterSubtitle: 'Thirty little stars sealed inside one glass jar.',
  eyebrow: 'Chapter III · Starlight Jar',
  title: 'Why It Is Always You',
  subtitle:
    'Every glowing heart inside this jar holds something I notice about you — tap one out or shake your phone to read it.',
  counterTemplate: {
    of: 'of',
    found: 'found',
  },
  categories: {
    tiny: 'Tiny Things',
    big: 'Big Things',
    funny: 'Funny Things',
  },
  controls: {
    rollRandom: 'Roll a random reason',
    rollAgain: 'Another one',
    enableShake: 'Enable shake to pull',
    shakeReadyHint: 'Shake phone or tap any star inside the jar',
    jarModeLabel: 'Star Jar',
    stackModeLabel: 'Card Stack',
    tapJarHint: 'Tap a glowing heart or star inside the jar',
    tapStackHint: 'Swipe or tap a card to reveal the next reason',
    openFinalCta: 'The one I can’t put into words',
  },
  noteCard: {
    emptyTitle: 'Ready whenever you are',
    emptyPrompt: 'Pull a star from the jar to unfold your first note.',
    reasonPrefix: 'Reason',
    signature: '— carrot 💙',
  },
  finalMoment: {
    dialogTitle: 'The final reason',
    eyebrow: '30 / 30 Unfolded',
    heading: 'The One I Can’t Put Into Words',
    paragraphs: [
      'Thirty reasons barely scratch the surface of why spending time with you makes everything in my life feel lighter, funnier, and worth remembering.',
      'It is not just the jokes, or the snacks, or how smart and playful you are. It is the quiet relief of knowing my favorite person in the world is right here.',
    ],
    vowLine: 'I am going to marry you one day, Neha. Love u dumbass.',
    signature: 'Forever yours, Thanmay',
    closeLabel: 'Close final note',
  },
  nextChapterCtaPrefix: 'Continue to',
  fallbackHomeCta: 'Return to our sky',
};
