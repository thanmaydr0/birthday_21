import { SITE_CONFIG } from './config';

export interface BirthdayWish {
  id: string;
  tone: 'tender' | 'funny';
  text: string;
}

export interface CakeCopy {
  chapterTitle: string;
  chapterSubtitle: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  wishStep: {
    prompt: string;
    inputLabel: string;
    inputPlaceholder: string;
    continueCta: string;
    savedWishPrefix: string;
  };
  blowStep: {
    candlesRemainingLabel: string;
    useMicCta: string;
    micListeningLabel: string;
    micUnavailableToast: string;
    tapToBlowCta: string;
    swipeHint: string;
  };
  celebration: {
    title: string;
    subtitle: string;
    replayMusicCta: string;
    relightCta: string;
  };
  cutStep: {
    heading: string;
    instruction: string;
    buttonFallback: string;
    hiddenNoteTitle: string;
    hiddenNoteBody: string;
    hiddenNoteSignature: string;
  };
  wishesDeck: {
    heading: string;
    subheading: string;
    counterSuffix: string;
    prevLabel: string;
    nextLabel: string;
    wishes: readonly BirthdayWish[];
  };
  nextChapterCtaPrefix: string;
  fallbackHomeCta: string;
}

export const CAKE_COPY: CakeCopy = {
  chapterTitle: 'Birthday Cake',
  chapterSubtitle: 'Twenty-one candles, a quiet wish, and a slice hiding one last note.',
  eyebrow: 'Chapter V · Twenty-One Candles',
  title: 'Make a Birthday Wish',
  subtitle:
    'Twenty-one warm flames waiting in the dark just for you, potato.',
  wishStep: {
    prompt: 'Close your eyes and make a wish…',
    inputLabel: 'Write your wish to send up in a lantern (optional)',
    inputPlaceholder: 'Something only you and the stars know…',
    continueCta: 'Step up to the cake',
    savedWishPrefix: 'Floating above in a lantern:',
  },
  blowStep: {
    candlesRemainingLabel: 'candles lit',
    useMicCta: 'Blow with microphone',
    micListeningLabel: 'Listening — blow gently toward your mic…',
    micUnavailableToast:
      'Microphone stayed quiet — tap the blow button or swipe across the candles instead!',
    tapToBlowCta: 'Tap to blow',
    swipeHint: 'Or swipe right across the flames to blow them out',
  },
  celebration: {
    title: 'Happy 21st Birthday, Neha!',
    subtitle: 'Your lanterns are rising across the night sky.',
    replayMusicCta: 'Replay music box',
    relightCta: 'Relight candles',
  },
  cutStep: {
    heading: 'Cut the First Slice',
    instruction: 'Drag a line right across the cake below to slice it open',
    buttonFallback: 'Slice cake',
    hiddenNoteTitle: 'Tucked inside the slice',
    hiddenNoteBody:
      'No matter how many birthdays pass, you are still the girl I am going to marry one day. Now go collect your real-life treats — momos, donuts, and our aquarium date are waiting.',
    hiddenNoteSignature: 'love u dumbass — carrot 💙',
  },
  wishesDeck: {
    heading: `${SITE_CONFIG.ageTurning} Wishes for Your ${SITE_CONFIG.ageTurning}st Year`,
    subheading: 'Swipe or tap through twenty-one wishes from me to you.',
    counterSuffix: `of ${SITE_CONFIG.ageTurning}`,
    prevLabel: 'Previous wish',
    nextLabel: 'Next wish',
    wishes: [
      {
        id: 'w-1',
        tone: 'tender',
        text: '1. May this year give you mornings gentle enough that you never have to rush.',
      },
      {
        id: 'w-2',
        tone: 'funny',
        text: '2. May every single plate of momos you order arrive piping hot with double chutney.',
      },
      {
        id: 'w-3',
        tone: 'tender',
        text: '3. May you always see yourself with half the pride and warmth I feel when I look at you.',
      },
      {
        id: 'w-4',
        tone: 'funny',
        text: '4. May your Kinder Joy toys always actually be good ones instead of weird little stickers.',
      },
      {
        id: 'w-5',
        tone: 'tender',
        text: '5. May every project you crochet turn out cozy, neat, and exactly the shade of blue you love.',
      },
      {
        id: 'w-6',
        tone: 'funny',
        text: '6. May you keep being my favorite chaotic dumbass for at least the next eighty birthdays.',
      },
      {
        id: 'w-7',
        tone: 'tender',
        text: '7. May college stress stay light and your sharp mind keep surprising everyone including yourself.',
      },
      {
        id: 'w-8',
        tone: 'funny',
        text: '8. May nobody ever steal the last glazed donut or KitKat square out from under your nose.',
      },
      {
        id: 'w-9',
        tone: 'tender',
        text: '9. May our aquarium trip two days from now feel like stepping into a blue dream together.',
      },
      {
        id: 'w-10',
        tone: 'tender',
        text: '10. May you always have warm hands to hold whenever the air turns cold.',
      },
      {
        id: 'w-11',
        tone: 'funny',
        text: '11. May our camera roll collect another thousand blurry peace-sign selfies this year.',
      },
      {
        id: 'w-12',
        tone: 'tender',
        text: '12. May laughter always find you easily, even on the weeks that try too hard to feel serious.',
      },
      {
        id: 'w-13',
        tone: 'tender',
        text: '13. May one snowy mountain morning in Switzerland already be waiting on our future calendar.',
      },
      {
        id: 'w-14',
        tone: 'funny',
        text: '14. May you never grow out of calling me carrot when you want something sweet.',
      },
      {
        id: 'w-15',
        tone: 'tender',
        text: '15. May every quiet late-night walk feel safe, unhurried, and completely ours.',
      },
      {
        id: 'w-16',
        tone: 'funny',
        text: '16. May your energy stay permanently set to playful whenever we are supposed to be acting serious.',
      },
      {
        id: 'w-17',
        tone: 'tender',
        text: '17. May every step toward Japan someday bring us closer to waking up in a city we dreamed about.',
      },
      {
        id: 'w-18',
        tone: 'tender',
        text: '18. May you never once doubt how deeply and steadily you are chosen.',
      },
      {
        id: 'w-19',
        tone: 'funny',
        text: '19. May I keep winning zero arguments against you and still smile the whole time.',
      },
      {
        id: 'w-20',
        tone: 'tender',
        text: '20. May twenty-one be the year everything good we started in January grows even deeper.',
      },
      {
        id: 'w-21',
        tone: 'tender',
        text: '21. And above every wish on this card: one day, I get to marry you and celebrate every December 7th right beside you.',
      },
    ],
  },
  nextChapterCtaPrefix: 'Continue to',
  fallbackHomeCta: 'Return to our sky',
};
