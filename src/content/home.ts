export interface HomeCopy {
  chapterTitle: string;
  chapterSubtitle: string;
  eyebrow: string;
  headlinePrefix: string;
  subline: string;
  heroLocketAlt: string;
  heroLocketCaption: string;
  usStarAriaLabel: string;
  usStarSecret: {
    unlockedMessage: string;
    secretHint: string;
    openSecretCta: string;
  };
  timedHintBulb: {
    ariaLabel: string;
    title: string;
    body: string;
  };
  timeTogether: {
    eyebrow: string;
    sincePrefix: string;
    units: {
      years: string;
      months: string;
      days: string;
      hours: string;
      minutes: string;
      seconds: string;
    };
  };
  tour: {
    ctaLabel: string;
    noNextToastTitle: string;
    noNextToastBody: string;
  };
  constellations: {
    heading: string;
    subheading: string;
    visitedTag: string;
    unvisitedTag: string;
    previewTapHint: string;
    openChapterCta: string;
    finaleLockedHint: string;
    finaleUnlockedHint: string;
    finaleEarlyToastTitle: string;
    finaleEarlyToastBody: string;
    emptyNotice: string;
  };
}

export const HOME_COPY: HomeCopy = {
  chapterTitle: 'The Sky',
  chapterSubtitle: 'Every constellation in this universe belongs to you.',
  eyebrow: 'December 7 · Twenty-One',
  headlinePrefix: 'Happy Birthday,',
  subline:
    'Welcome to your corner of the night sky, potato. Every star here holds a piece of us.',
  heroLocketAlt: 'Portrait of Neha glowing inside a golden starlight locket',
  heroLocketCaption: 'my favorite face in any orbit',
  usStarAriaLabel: 'Tap the star for us',
  usStarSecret: {
    unlockedMessage:
      'Seven taps for a little truth: even in a sky full of stars, you are still my favorite dumbass.',
    secretHint: 'A hidden sky awaits at #/secret whenever you are ready.',
    openSecretCta: 'Follow the secret star',
  },
  timedHintBulb: {
    ariaLabel: 'Whispered secret clue',
    title: 'A quiet hint from carrot',
    body: 'Looking for the hidden door? Tap the little star right beside your name 7 times, type "potato" anywhere on a keyboard, shake your phone 3 times, or uncover 3 chapter secrets.',
  },
  timeTogether: {
    eyebrow: 'Time we have shared',
    sincePrefix: 'Counting every second since',
    units: {
      years: 'Years',
      months: 'Months',
      days: 'Days',
      hours: 'Hours',
      minutes: 'Minutes',
      seconds: 'Seconds',
    },
  },
  tour: {
    ctaLabel: 'Begin our story',
    noNextToastTitle: 'First chapter ahead',
    noNextToastBody: 'More story constellations are still being charted in the sky.',
  },
  constellations: {
    heading: 'Chart Your Night Sky',
    subheading:
      'Hover or tap any constellation to peek inside, then tap again to fly there.',
    visitedTag: 'Starlit',
    unvisitedTag: 'Unexplored',
    previewTapHint: 'Tap a constellation to reveal its chapter',
    openChapterCta: 'Fly to chapter',
    finaleLockedHint: 'Shines brighter after 5 chapters (still open whenever you want)',
    finaleUnlockedHint: 'All stars aligned — ready for the final chapter',
    finaleEarlyToastTitle: 'A gentle sky hint',
    finaleEarlyToastBody:
      'This final star shines brightest after visiting 5 chapters, though nothing stops you from peeking early.',
    emptyNotice:
      'Your chapter constellations will light up here as each page joins the sky.',
  },
};
