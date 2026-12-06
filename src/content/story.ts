import type { ChapterMood } from '@/lib/mood';

export interface StoryMemory {
  id: string;
  numeral: string;
  dateLabel: string;
  eraLabel: string;
  title: string;
  story: string;
  marginNote: string;
  photoId: string;
  mood: ChapterMood;
  isBridge?: boolean;
  hasSecretStar?: boolean;
  secretWhisper?: string;
}

export interface StoryCopy {
  chapterTitle: string;
  chapterSubtitle: string;
  opening: {
    eyebrow: string;
    title: string;
    subtitle: string;
    constellationLabel: string;
    stylizedCaption: string;
    scrollPrompt: string;
  };
  threadMarkerLabel: string;
  railAriaLabel: string;
  railOpeningLabel: string;
  railClosingLabel: string;
  secretStarAriaLabel: string;
  closing: {
    eyebrow: string;
    title: string;
    daysPrefix: string;
    daysSuffix: string;
    reflection: string;
    signature: string;
    nextChapterCtaPrefix: string;
    fallbackHomeCta: string;
  };
  memories: readonly StoryMemory[];
}

export const STORY_COPY: StoryCopy = {
  chapterTitle: 'Our Story',
  chapterSubtitle: 'From college friends to the favorite part of my every day.',
  opening: {
    eyebrow: 'Chapter I · January 21, 2026',
    title: 'The sky that night',
    subtitle:
      'Every star below is drawn from the day our story quietly began — slowly turning from friends into something neither of us wanted to leave behind.',
    constellationLabel: 'us',
    stylizedCaption: 'A stylized star chart seeded by 2026-01-21',
    scrollPrompt: 'Scroll slowly through our stars',
  },
  threadMarkerLabel: 'us',
  railAriaLabel: 'Timeline memory jump navigation',
  railOpeningLabel: 'The Sky',
  railClosingLabel: 'Today',
  secretStarAriaLabel: 'Hidden star beside margin note',
  closing: {
    eyebrow: 'And today…',
    title: 'Still Choosing You',
    daysPrefix: 'That makes',
    daysSuffix: 'days since our story started.',
    reflection:
      'Every chapter behind us was only the beginning. What I want most is simple, and I never want you to doubt it: I am going to marry you one day, Neha.',
    signature: 'love u dumbass — your carrot',
    nextChapterCtaPrefix: 'Continue to',
    fallbackHomeCta: 'Return to our sky',
  },
  memories: [
    {
      id: 'college-friends',
      numeral: '01',
      dateLabel: '2026 · 01 · 21',
      eraLabel: 'College Days',
      title: 'Friends First, Then Everything',
      story:
        'We met in college with no big dramatic movie cue — just two people hanging out, teasing each other, and slowly realizing that the hours went by way too fast whenever you were around.',
      marginNote: 'still remember pretending I wasn’t always looking for you in the hallway.',
      photoId: 'img20261029084722-009d90',
      mood: {
        bgStart: '#070918',
        bgMid: '#12193B',
        bgEnd: '#1E2A63',
        accent: '#7DD3FC',
        secondary: '#F2C879',
        glow: 'rgba(125, 211, 252, 0.25)',
        nebula: 'rgba(185, 166, 255, 0.16)',
      },
    },
    {
      id: 'first-date',
      numeral: '02',
      dateLabel: 'First Date',
      eraLabel: 'Warm Amber',
      title: 'Our First Date',
      story:
        'Sitting across from you for the first time as more than just friends, trying to act calm while you smiled like it was the easiest thing in the world. Time moved differently that afternoon.',
      marginNote: 'you were already funnier and cuter than my nerves could handle.',
      photoId: 'img20261014111530-f07ffd',
      mood: {
        bgStart: '#120816',
        bgMid: '#261332',
        bgEnd: '#3B1C42',
        accent: '#F2C879',
        secondary: '#E8A0A8',
        glow: 'rgba(242, 200, 121, 0.3)',
        nebula: 'rgba(232, 160, 168, 0.18)',
      },
    },
    {
      id: 'first-kiss',
      numeral: '03',
      dateLabel: 'First Kiss',
      eraLabel: 'Rose Gold',
      title: 'Our First Kiss',
      story:
        'One heartbeat of quiet, and then the whole room went blurry around the edges. Every doubt disappeared in half a second, replaced by the kind of warmth that stays in your chest for days.',
      marginNote: 'my favorite moment before my brain even caught up.',
      photoId: 'img20261014141704-9094fb',
      mood: {
        bgStart: '#150618',
        bgMid: '#2D1036',
        bgEnd: '#4A194E',
        accent: '#FF5FA2',
        secondary: '#F7CFD3',
        glow: 'rgba(255, 95, 162, 0.3)',
        nebula: 'rgba(232, 160, 168, 0.22)',
      },
    },
    {
      id: 'choosing-each-other',
      numeral: '04',
      dateLabel: 'In Between',
      eraLabel: 'Ordinary Gold',
      title: 'And Then We Kept Choosing Each Other',
      story:
        'Between big milestones, it was the playful chaos in the middle that made me fall completely — sharing snacks, chasing momos and donuts, watching you crochet, and realizing how much I simply love spending time with you.',
      marginNote: 'you + a Kinder Joy is still my favorite peace treaty.',
      photoId: 'img20261106094149-97b062',
      isBridge: true,
      hasSecretStar: true,
      secretWhisper: 'Psst — you found the tucked-away margin star, potato. 💙',
      mood: {
        bgStart: '#09091A',
        bgMid: '#18143B',
        bgEnd: '#28205A',
        accent: '#F6E3C5',
        secondary: '#B9A6FF',
        glow: 'rgba(185, 166, 255, 0.25)',
        nebula: 'rgba(242, 200, 121, 0.15)',
      },
    },
    {
      id: 'my-birthday',
      numeral: '05',
      dateLabel: 'My Birthday',
      eraLabel: 'Sunlit Laugh',
      title: 'My Birthday With You',
      story:
        'Usually birthdays feel like ordinary calendar pages, until you showed up with all your bright, playful energy and turned mine into something I wanted to replay twice over.',
      marginNote: 'best gift was literally just having you there laughing.',
      photoId: 'img20261106100841-b8143e',
      mood: {
        bgStart: '#120816',
        bgMid: '#281533',
        bgEnd: '#3F1F47',
        accent: '#F2C879',
        secondary: '#F7CFD3',
        glow: 'rgba(242, 200, 121, 0.34)',
        nebula: 'rgba(255, 95, 162, 0.18)',
      },
    },
    {
      id: 'closer-still',
      numeral: '06',
      dateLabel: 'Closer Still',
      eraLabel: 'Velvet Midnight',
      title: 'When the World Went Quiet',
      story:
        'There was a night when all the noise outside vanished and it was just your breath, your hands, and the kind of closeness that makes two people feel safe enough to belong completely to each other.',
      marginNote: 'never felt closer to anyone in my whole life.',
      photoId: 'img20261106095021-ffd9a2',
      mood: {
        bgStart: '#0D0516',
        bgMid: '#1E0D33',
        bgEnd: '#32144C',
        accent: '#E8A0A8',
        secondary: '#B9A6FF',
        glow: 'rgba(232, 160, 168, 0.3)',
        nebula: 'rgba(255, 95, 162, 0.2)',
      },
    },
    {
      id: 'every-walk-after',
      numeral: '07',
      dateLabel: 'Blue Lights',
      eraLabel: 'Late Evenings',
      title: 'Every Walk & Blue Night After',
      story:
        'Every late evening since, under glowing street lights or nowhere special at all, you stay just as smart, chaotic, tender, and impossibly mine — making every tomorrow look brighter than today.',
      marginNote: 'blue lights, dumb jokes, and both of us not wanting to go home.',
      photoId: 'img20261122182524-b64bb6',
      isBridge: true,
      mood: {
        bgStart: '#060A1A',
        bgMid: '#101C42',
        bgEnd: '#1C2E66',
        accent: '#7DD3FC',
        secondary: '#F2C879',
        glow: 'rgba(125, 211, 252, 0.3)',
        nebula: 'rgba(185, 166, 255, 0.22)',
      },
    },
  ],
};
