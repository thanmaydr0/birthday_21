export interface OpenWhenEnvelope {
  id: string;
  title: string;
  teaser: string;
  body: string;
  /** Optional local ISO date string keeping the envelope sealed until that birthday */
  lockedUntil?: string;
  lockedMessage?: string;
}

export interface LetterMarginPolaroid {
  photoId: string;
  caption: string;
  side: 'left' | 'right';
}

export interface LettersCopy {
  chapterTitle: string;
  chapterSubtitle: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  seal: {
    addressedTo: string;
    prompt: string;
    buttonLabel: string;
    monogram: string;
  };
  letter: {
    salutation: string;
    dateHeader: string;
    revealAllCta: string;
    paragraphs: readonly string[];
    closingLine: string;
    signatureName: string;
    postscript: string;
  };
  voiceNote: {
    eyebrow: string;
    title: string;
    playLabel: string;
    pauseLabel: string;
  };
  marginPolaroids: readonly LetterMarginPolaroid[];
  openWhen: {
    heading: string;
    subheading: string;
    openedBadge: string;
    unreadBadge: string;
    lockedBadge: string;
    closeModalLabel: string;
    modalSignature: string;
    progressLabel: string;
    envelopes: readonly OpenWhenEnvelope[];
  };
  nextChapterCtaPrefix: string;
  fallbackHomeCta: string;
}

export const LETTERS_COPY: LettersCopy = {
  chapterTitle: 'Letters',
  chapterSubtitle: 'One long letter I meant with every word, plus envelopes for later.',
  eyebrow: 'Chapter IV · Ink & Starlight',
  title: 'Words Kept for You',
  subtitle:
    'Break the wax seal whenever you are ready to read slowly — and keep the smaller envelopes for all the nights ahead.',
  seal: {
    addressedTo: 'For Neha, on turning 21',
    prompt: 'Tap the wax seal to unfold my letter to you',
    buttonLabel: 'Break seal & read letter',
    monogram: 'T ♥ N',
  },
  letter: {
    salutation: 'Dear Neha,',
    dateHeader: 'December 7, 2026',
    revealAllCta: 'Reveal whole letter',
    paragraphs: [
      'Happy twenty-first birthday, my favorite potato. Sitting down to write something worthy of you feels slightly unfair to words, because everything good about being with you lives in how it feels when you are actually standing right beside me — laughing too hard, talking a mile a minute, and turning ordinary days into something I never want to rush through.',
      'When I look back to January, it still makes me smile how naturally everything shifted for us. We started as friends in college, with no grand announcement, and somehow without warning you became the person I wanted to tell every single dumb thing to first. Slowly turning from friends into a couple with you has honestly been the easiest, happiest thing I have ever fallen into.',
      'You have no idea how much brightness your playful, energetic self brings into my head. You are genuinely funny without even trying, way smarter than you give yourself credit for, and somehow impossibly cute even when you are teasing me relentlessly or calling me carrot across the room. Even the smallest things — watching you focus while crocheting, seeing your face light up over momos or donuts, or bribing you with a Kinder Joy or a KitKat — stay stuck in my memory longer than you probably realize.',
      'I love how safe and unhurried time feels with you. Whether we are celebrating my birthday, holding each other in the quiet after everyone else leaves, or just walking along lit-up streets talking nonsense, I never once feel like I have to pretend to be anything else around you. With you, even silence feels warm.',
      'And when I think about everything ahead of us — taking you on little adventures like the aquarium in a couple of days, eventually walking through Switzerland together with cold hands, or figuring out what life looks like living in Japan — every single version of the future only sounds exciting because you are in the middle of it.',
      'So if you forget every other sentence on this whole site, keep this one tucked safely somewhere close: I am going to marry you one day, Neha. Not as a movie line and not just because it is your birthday, but because I cannot imagine wanting to do this life with anyone else.',
    ],
    closingLine: 'Twenty-one looks incredible on you already. Love u dumbass.',
    signatureName: 'Thanmay',
    postscript: 'P.S. You are stuck with your carrot forever 💙',
  },
  voiceNote: {
    eyebrow: 'Voice Message',
    title: 'Press play: a message for you',
    playLabel: 'Play voice note',
    pauseLabel: 'Pause voice note',
  },
  marginPolaroids: [
    {
      photoId: 'img20261014111530-f07ffd',
      caption: 'across the table from you',
      side: 'left',
    },
    {
      photoId: 'img20261014141704-9094fb',
      caption: 'my favorite cheek kiss',
      side: 'right',
    },
    {
      photoId: 'img20261106100841-b8143e',
      caption: 'that unstoppable laugh',
      side: 'left',
    },
  ],
  openWhen: {
    heading: 'Open When…',
    subheading:
      'Small folded notes for different moods and nights ahead — tap any envelope when the moment matches.',
    openedBadge: 'Read',
    unreadBadge: 'Sealed',
    lockedBadge: 'Locked until 22',
    closeModalLabel: 'Fold envelope away',
    modalSignature: '— always, Thanmay 💙',
    progressLabel: 'envelopes opened',
    envelopes: [
      {
        id: 'miss-me',
        title: 'Open when you miss me',
        teaser: 'For the quiet minutes when we are apart.',
        body: 'Hey potato. If you opened this because the distance feels annoying right now, take one slow breath and remember I am probably checking my phone hoping you texted too. Look back at our pictures, put on something cozy, and count down to the next time I get to annoy you in person. Missing you only proves how much better everything is when you are near me.',
      },
      {
        id: 'cant-sleep',
        title: 'Open when you can’t sleep',
        teaser: 'When your brain refuses to switch off at 2 AM.',
        body: 'Put your phone brightness down, dumbass, and stop scrolling. Whatever your mind is racing through tonight does not have to be solved before morning. Imagine us somewhere quiet and cool, nothing urgent on the calendar, just breathing slow side by side. Close your eyes for me, potato — I will still be right here tomorrow.',
      },
      {
        id: 'need-laugh',
        title: 'Open when you need a laugh',
        teaser: 'Emergency reminder of your carrot.',
        body: 'Friendly reminder that your boyfriend literally answers to the name carrot and spends hours secretly grinning at your terrible jokes. Go get yourself momos, donuts, or a Kinder Joy immediately — doctor’s orders — and remember how ridiculous we look making peace signs in half our selfies. Smile for me once right now. There you go.',
      },
      {
        id: 'feel-unloved',
        title: 'Open when you feel unloved',
        teaser: 'Read this carefully if doubt ever creeps in.',
        body: 'Listen to me very clearly, Neha: if your head ever tries to tell you that you are hard to love or not enough, your head is lying to you. You are my favorite person in any room, my favorite friend, and the girl I genuinely plan to marry one day. Nothing changes how proudly I choose you — not a bad day, not a mood, not anything. Love u dumbass. 💙',
      },
      {
        id: 'angry-at-me',
        title: 'Open when you are angry at me',
        teaser: 'When I have been an actual idiot.',
        body: 'Okay, first: you are probably right and I probably earned at least half of that glare. Give me a chance to actually listen without getting defensive, because fixing things with you always matters infinitely more to me than winning some dumb argument. Also, I am already mentally calculating how many KitKats or momos it takes to earn back one small smile.',
      },
      {
        id: 'best-day',
        title: 'Open when you want to remember our best day',
        teaser: 'Press rewind on a feeling worth keeping.',
        body: 'Think back to the days that had zero big plan — just walking around laughing until our cheeks hurt, sitting on benches under the trees, sneaking little kisses when nobody was looking, and taking way too many blurry selfies. We already have days like that behind us, and the best part is how many more are waiting for us.',
      },
      {
        id: 'just-because',
        title: 'Open just because',
        teaser: 'No crisis required — just a note.',
        body: 'Nothing dramatic happened today; I just wanted you to have one extra reminder that you make my life noticeably softer just by existing in it. Whatever you are doing right now — crocheting, studying, resting, or eating snacks — I hope something small makes you smile in the next ten minutes. And yes, you look cute today.',
      },
      {
        id: 'heavy-day',
        title: 'Open when everything feels heavy',
        teaser: 'When college or life piles up at once.',
        body: 'You are one of the smartest, strongest people I know, even on the afternoons when you feel completely wiped out. You do not have to carry everything all by yourself anymore. Let me take some of the noise off your shoulders tonight, bring you something sweet, and remind you that tomorrow will not feel as heavy as today.',
      },
      {
        id: 'turn-22',
        title: 'Open when you turn 22',
        teaser: 'Sealed with starlight until December 7, 2027.',
        lockedUntil: '2027-12-07T00:00:00',
        lockedMessage:
          'Nice try, potato! This envelope stays sealed until your 22nd birthday on December 7, 2027.',
        body: 'Happy 22nd birthday, Neha. If you are reading this a whole year later, I hope we are still laughing at the same stupid jokes, still crossing places off our map together, and even closer to every dream we talked about back when you turned twenty-one. Love you more every single orbit.',
      },
    ],
  },
  nextChapterCtaPrefix: 'Continue to',
  fallbackHomeCta: 'Return to our sky',
};
