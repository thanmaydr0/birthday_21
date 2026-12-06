export interface GateIntroLine {
  id: string;
  text: string;
  subtext?: string;
}

export interface GateCopy {
  chapterTitle: string;
  chapterSubtitle: string;
  addressedTo: string;
  sealedWhisper: string;
  holdHintPointer: string;
  holdHintKeyboard: string;
  holdingProgressLabel: string;
  waxMonogram: string;
  letterInsideTitle: string;
  letterInsideSnippet: string;
  letterInsideSignature: string;
  countdown: {
    eyebrow: string;
    heading: string;
    note: string;
    units: {
      days: string;
      hours: string;
      minutes: string;
      seconds: string;
    };
  };
  welcomeBack: {
    eyebrow: string;
    heading: string;
    message: string;
    enterCta: string;
    replayCta: string;
  };
  intro: {
    skipCta: string;
    constellationLabel: string;
    lines: readonly GateIntroLine[];
  };
}

export const GATE_COPY: GateCopy = {
  chapterTitle: 'The Envelope',
  chapterSubtitle: 'A sealed star waiting only for your hands.',
  addressedTo: 'For Neha',
  sealedWhisper: 'Twenty-one years of light, folded into one quiet night sky.',
  holdHintPointer: 'Press and hold the wax seal to open',
  holdHintKeyboard: 'Or hold Space / Enter',
  holdingProgressLabel: 'Breaking the wax seal',
  waxMonogram: 'N · T',
  letterInsideTitle: 'My favorite potato,',
  letterInsideSnippet:
    'I built a sky where every star remembers something about you.',
  letterInsideSignature: '— your carrot',
  countdown: {
    eyebrow: 'Sealed until midnight',
    heading: 'Almost December Seven',
    note: 'Come back when the clock hits zero, potato. Some skies are worth waiting a few hours for.',
    units: {
      days: 'Days',
      hours: 'Hours',
      minutes: 'Minutes',
      seconds: 'Seconds',
    },
  },
  welcomeBack: {
    eyebrow: 'The seal is already broken',
    heading: 'Welcome back, potato',
    message: 'Your sky is still warm and waiting right where you left it.',
    enterCta: 'Step back inside',
    replayCta: 'Replay the intro',
  },
  intro: {
    skipCta: 'Skip intro',
    constellationLabel: 'Us',
    lines: [
      {
        id: 'line-1',
        text: 'Before you turned twenty-one, you were just a friend walking across the same college halls.',
        subtext: 'Funny how a sky changes slowly, then all at once.',
      },
      {
        id: 'line-2',
        text: 'Somewhere between teasing each other and never wanting the day to end, you became my favorite place to be.',
      },
      {
        id: 'line-3',
        text: 'You bring so much chaotic energy, smart remarks, blue hearts, and crooked little laughs into my life.',
        subtext: 'And yes, momos and Kinder Joy still count as a love language.',
      },
      {
        id: 'line-4',
        text: 'Every thread you crochet, every quiet minute beside you, feels softer than anything I knew before.',
      },
      {
        id: 'line-5',
        text: 'I am going to marry you one day, Neha — and this small universe is just a rehearsal for how much I want to give you.',
      },
      {
        id: 'line-6',
        text: 'Happy 21st birthday. Step inside the sky I wrote for you — love u dumbass.',
      },
    ],
  },
};
