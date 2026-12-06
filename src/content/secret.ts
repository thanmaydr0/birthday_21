export interface SecretCopy {
  chapterTitle: string;
  chapterSubtitle: string;
  unlockedToastTitle: string;
  unlockedToastBody: string;
  lockedView: {
    eyebrow: string;
    title: string;
    description: string;
    progressPrefix: string;
    cluesHeading: string;
    clues: readonly string[];
    returnCta: string;
  };
  unlockedView: {
    eyebrow: string;
    unlockedViaPrefix: string;
    title: string;
    lead: string;
    paragraphs: readonly string[];
    photoCaption: string;
    videoHeading: string;
    hiddenLineCta: string;
    hiddenLineRevealedLabel: string;
    hiddenLine: string;
    signoff: string;
    backHomeCta: string;
  };
}

export const SECRET_COPY: SecretCopy = {
  chapterTitle: 'The Secret Sky',
  chapterSubtitle: 'A quiet room behind all the constellations',
  unlockedToastTitle: 'Secret constellation unlocked!',
  unlockedToastBody: 'There is a quiet hidden page waiting just for you at #/secret.',
  lockedView: {
    eyebrow: 'Sealed Starlight',
    title: 'Almost Found the Secret Door',
    description:
      'There is one small constellation tucked behind the map—left only for curious eyes and stubborn potatoes.',
    progressPrefix: 'Chapter secrets uncovered so far',
    cluesHeading: 'Any one of these opens the lock:',
    clues: [
      'Tap the twinkling star right beside your name on The Sky 7 times.',
      'Type your nickname ("potato" or "neha") anywhere on a desktop keyboard.',
      'Shake your phone gently 3 times.',
      'Discover hidden stars inside at least 3 different chapters.',
    ],
    returnCta: 'Explore the sky for clues',
  },
  unlockedView: {
    eyebrow: 'Private Orbit · Unlocked',
    unlockedViaPrefix: 'Found by',
    title: 'Just Between Potato & Carrot',
    lead: 'If you made it past the hidden lock, take a breath—this corner isn’t for a show.',
    paragraphs: [
      'I spent a lot of quiet late nights putting every constellation together for you, trying to turn the things I feel every day into something you could actually hold in your hands.',
      'You are genuinely my favorite person to do nothing with. Whether you’re focused over crochet yarn, laughing way too hard at something stupid I said, stealing warmth on a tired evening, or plotting which momos spot we’re hitting next—life simply fits better when you are right there.',
      'From being friends in college to calling you mine since 21 January 2026, watching you turn twenty-one feels surreal in the best way. No matter how playful I act calling you dumbass, the quiet truth underneath all the jokes never shakes:',
    ],
    photoCaption: 'Kept only here—one of my favorite frames of you.',
    videoHeading: 'One more clip kept just for you',
    hiddenLineCta: 'Reveal the final secret line',
    hiddenLineRevealedLabel: 'Kept beneath every joke',
    hiddenLine:
      'Even after Switzerland, Japan, a thousand donuts, and a lifetime of blue hearts—I am going to marry you one day. Love u dumbass. 💙',
    signoff: 'Always your carrot, Thanmay',
    backHomeCta: 'Return to our sky',
  },
};
