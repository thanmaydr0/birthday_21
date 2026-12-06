export type MilestoneEra = 'soon' | 'next-year' | 'someday';

export type MilestoneIllustrationId =
  | 'aquarium'
  | 'treats'
  | 'crochet'
  | 'compass'
  | 'switzerland'
  | 'japan'
  | 'rings';

export interface FutureMilestone {
  id: string;
  era: MilestoneEra;
  horizonLabel: string;
  title: string;
  caption: string;
  illustration: MilestoneIllustrationId;
}

export interface DreamSeed {
  id: string;
  text: string;
  eraTag: string;
}

export interface PromiseLine {
  id: string;
  numberLabel: string;
  text: string;
  note: string;
}

export interface FutureChapterCopy {
  chapterTitle: string;
  chapterSubtitle: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  sectionNav: {
    futureTab: string;
    couponsTab: string;
  };
  journey: {
    heading: string;
    subheading: string;
    eraLabels: Record<MilestoneEra, string>;
    milestones: readonly FutureMilestone[];
  };
  dreams: {
    heading: string;
    subheading: string;
    completedCountSuffix: string;
    inputPlaceholder: string;
    addButtonLabel: string;
    customBadge: string;
    removeDreamAria: string;
    sparkleToastTitle: string;
    sparkleToastBody: string;
    starterDreams: readonly DreamSeed[];
  };
  promises: {
    heading: string;
    subheading: string;
    signatureLine: string;
    items: readonly PromiseLine[];
  };
  nextChapterCtaPrefix: string;
  fallbackHomeCta: string;
}

export const FUTURE_COPY: FutureChapterCopy = {
  chapterTitle: 'Future & Coupons',
  chapterSubtitle: 'Where the road bends next, and a wallet kept just for you',
  eyebrow: 'Horizon & Keepsakes',
  title: 'Every Mile Still Ahead',
  subtitle:
    'I love who we are right now, Neha—and I love how much sky we haven’t even stepped into yet.',
  sectionNav: {
    futureTab: 'Our Future',
    couponsTab: 'Birthday Coupons',
  },
  journey: {
    heading: 'The Road Written Above Us',
    subheading:
      'Follow the glowing path from two days from now all the way to the life I want to build beside you.',
    eraLabels: {
      soon: 'Soon',
      'next-year': 'Next Year',
      someday: 'Someday',
    },
    milestones: [
      {
        id: 'ms-aquarium',
        era: 'soon',
        horizonLabel: 'In two days',
        title: 'Blue Water & Your Hand in Mine',
        caption:
          'Our aquarium date is almost here. Standing under deep-blue glass watching everything glow—though I already know I’ll spend half of it just watching your face light up, potato.',
        illustration: 'aquarium',
      },
      {
        id: 'ms-treats',
        era: 'soon',
        horizonLabel: 'This season',
        title: 'Unlimited Snack Detours',
        caption:
          'Warm plates of momos, donut stops just because, cracking open Kinder Joy surprises, and splitting KitKats whenever a day needs a little sweetness.',
        illustration: 'treats',
      },
      {
        id: 'ms-crochet',
        era: 'next-year',
        horizonLabel: 'Next year',
        title: 'Quiet Evenings & Crochet Yarn',
        caption:
          'More slow afternoons watching your hands weave tiny loops out of blue yarn while I steal your focus with bad jokes.',
        illustration: 'crochet',
      },
      {
        id: 'ms-more-us',
        era: 'next-year',
        horizonLabel: 'Every year after',
        title: 'Growing Beyond Twenty-One Together',
        caption:
          'From college friends who accidentally fell for each other to whatever next year brings—I still want every ordinary Tuesday to end next to you.',
        illustration: 'compass',
      },
      {
        id: 'ms-switzerland',
        era: 'someday',
        horizonLabel: 'Someday · Two Passports',
        title: 'Visiting Switzerland Together',
        caption:
          'Cold mountain air, train windows misting up over white peaks, your blue scarf tucked up to your chin—and carrot still refusing to let you freeze.',
        illustration: 'switzerland',
      },
      {
        id: 'ms-japan',
        era: 'someday',
        horizonLabel: 'Someday · Home',
        title: 'Living in Japan Together',
        caption:
          'Not just passing through on vacation—having our own little doorway, late-night konbini runs, and building a real, ridiculous, gentle life together.',
        illustration: 'japan',
      },
      {
        id: 'ms-forever',
        era: 'someday',
        horizonLabel: 'The quiet promise',
        title: 'Marrying You One Day',
        caption:
          'If you ever wonder how far down this sky road I’m looking, read this clearly: I am going to marry you one day, potato.',
        illustration: 'rings',
      },
    ],
  },
  dreams: {
    heading: 'Our Shared Wishlist',
    subheading:
      'Tick off the dreams waiting for us—or write new ones of your own straight into the sky.',
    completedCountSuffix: 'dreams starred',
    inputPlaceholder: 'Write another dream for us, potato…',
    addButtonLabel: 'Add Dream',
    customBadge: 'Your wish',
    removeDreamAria: 'Remove custom dream',
    sparkleToastTitle: 'Starred in our sky',
    sparkleToastBody: 'Added to our shared wishlist—I’m keeping every word of it.',
    starterDreams: [
      {
        id: 'dream-aquarium',
        text: 'Stand by the biggest blue tank on our aquarium date in two days',
        eraTag: 'Soon',
      },
      {
        id: 'dream-treats',
        text: 'Conquer an absurd momos + donuts + Kinder Joy evening with zero regrets',
        eraTag: 'Anytime',
      },
      {
        id: 'dream-switzerland',
        text: 'Visit Switzerland together and take way too many snowy photos',
        eraTag: 'Someday',
      },
      {
        id: 'dream-japan',
        text: 'Live in Japan together—real apartment keys, slow mornings, neon nights',
        eraTag: 'Someday',
      },
      {
        id: 'dream-marry',
        text: 'Stand together when I finally get to marry you one day 💙',
        eraTag: 'Always',
      },
    ],
  },
  promises: {
    heading: 'Small Promises I Mean',
    subheading: 'Nothing loud or theatrical—just the honest things carrot keeps for you.',
    signatureLine: 'Always yours, Thanmay (carrot)',
    items: [
      {
        id: 'promise-1',
        numberLabel: '01',
        text: 'To show up to our aquarium trip in two days ready to spend every minute admiring you.',
        note: 'blue glass, better company',
      },
      {
        id: 'promise-2',
        numberLabel: '02',
        text: 'To never hesitate when a day calls for hot momos, glazed donuts, KitKat, or a Kinder Joy.',
        note: 'emergency treat protocol',
      },
      {
        id: 'promise-3',
        numberLabel: '03',
        text: 'To keep cheering on every cute blue stitch you crochet, even when I accidentally tangle the yarn.',
        note: 'proud fan club of one',
      },
      {
        id: 'promise-4',
        numberLabel: '04',
        text: 'To match your playful, chaotic energy on bright days and stay quiet and steady on the heavy ones.',
        note: 'in every weather',
      },
      {
        id: 'promise-5',
        numberLabel: '05',
        text: 'To never stop laughing with you—even when I only get called carrot while calling you dumbass.',
        note: 'forever inside joke',
      },
      {
        id: 'promise-6',
        numberLabel: '06',
        text: 'To work toward those flights to Switzerland and a real front door for us in Japan.',
        note: 'passports & patience',
      },
      {
        id: 'promise-7',
        numberLabel: '07',
        text: 'To keep noticing just how smart, funny, and endlessly cute you are—years after twenty-one.',
        note: 'my favorite person',
      },
      {
        id: 'promise-8',
        numberLabel: '08',
        text: 'To love you clearly enough that you never have to doubt it: I am going to marry you one day.',
        note: 'love u dumbass',
      },
    ],
  },
  nextChapterCtaPrefix: 'Continue to',
  fallbackHomeCta: 'Return to our sky',
};
