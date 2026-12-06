export interface QuizOption {
  id: string;
  label: string;
  isMatch: boolean;
  feedback: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: readonly QuizOption[];
}

export interface QuizResultTier {
  minScore: number;
  title: string;
  message: string;
}

export interface QuizCopy {
  title: string;
  subtitle: string;
  questionPrefix: string;
  nextButton: string;
  finishButton: string;
  retryButton: string;
  scoreLabel: string;
  pointsEarnedLabel: string;
  questions: readonly QuizQuestion[];
  resultTiers: readonly QuizResultTier[];
}

export const QUIZ_COPY: QuizCopy = {
  title: 'How Well Do You Know Us?',
  subtitle: 'Zero failing allowed — just nine questions about us and terrible decoys.',
  questionPrefix: 'Question',
  nextButton: 'Next question',
  finishButton: 'See my title',
  retryButton: 'Play quiz again',
  scoreLabel: 'Score',
  pointsEarnedLabel: 'Love points earned',
  questions: [
    {
      id: 'q1',
      prompt: 'Where did our whole story slowly begin before we became a couple?',
      options: [
        {
          id: 'a',
          label: 'In college, slowly turning from friends into us',
          isMatch: true,
          feedback: 'Obviously! Best plot twist college ever gave me.',
        },
        {
          id: 'b',
          label: 'At a dramatic airport sprint in the rain',
          isMatch: false,
          feedback: 'Very cinematic, dumbass, but no — college gets all the credit.',
        },
        {
          id: 'c',
          label: 'Fighting over the last plate of momos at midnight',
          isMatch: false,
          feedback: 'Honestly plausible, yet somehow we actually started as college friends.',
        },
      ],
    },
    {
      id: 'q2',
      prompt: 'What date is written at the very start of our timeline?',
      options: [
        {
          id: 'a',
          label: 'January 21, 2026',
          isMatch: true,
          feedback: 'Gold star for my favorite potato. Never forgetting 2026-01-21.',
        },
        {
          id: 'b',
          label: 'February 30, 2026',
          isMatch: false,
          feedback: 'Look at the calendar again, potato — February 30 does not exist!',
        },
        {
          id: 'c',
          label: 'December 7, 2005',
          isMatch: false,
          feedback: 'That one is all yours, birthday girl — our us-date is Jan 21!',
        },
      ],
    },
    {
      id: 'q3',
      prompt: 'Which iconic vegetable duo are we officially named after?',
      options: [
        {
          id: 'a',
          label: 'Broccoli & Cauliflower',
          isMatch: false,
          feedback: 'Absolutely not. Zero romance in cauliflower.',
        },
        {
          id: 'b',
          label: 'Potato (you) & Carrot (me)',
          isMatch: true,
          feedback: 'Correct! The elite root-vegetable power couple.',
        },
        {
          id: 'c',
          label: 'Tomato & Onion',
          isMatch: false,
          feedback: 'Sounds like a recipe, not us — we are strictly Potato & Carrot.',
        },
      ],
    },
    {
      id: 'q4',
      prompt: 'Which snack combination is an instant mood booster for you?',
      options: [
        {
          id: 'a',
          label: 'Plain boiled celery and salted crackers',
          isMatch: false,
          feedback: 'You would throw that straight at my head.',
        },
        {
          id: 'b',
          label: 'Momos, donuts, Kinder Joy & KitKat',
          isMatch: true,
          feedback: 'Four-for-four. Consider this your official snack voucher.',
        },
        {
          id: 'c',
          label: 'Only sparkling water with lemon',
          isMatch: false,
          feedback: 'Nice try pretending to be fancy when momos exist.',
        },
      ],
    },
    {
      id: 'q5',
      prompt: 'Which color & emoji practically have your name written on them?',
      options: [
        {
          id: 'a',
          label: 'Blue & 💙',
          isMatch: true,
          feedback: 'Blue hearts forever. Every time I see 💙 I think of you.',
        },
        {
          id: 'b',
          label: 'Neon Lime & 🦖',
          isMatch: false,
          feedback: 'Cute dinosaur, wrong color — it is blue all day long.',
        },
        {
          id: 'c',
          label: 'Beige & 📎',
          isMatch: false,
          feedback: 'Beige paperclip?! Do I look like I date an office printer?',
        },
      ],
    },
    {
      id: 'q6',
      prompt: 'What cozy hobby keeps your hands busy when you unwind?',
      options: [
        {
          id: 'a',
          label: 'Crocheting',
          isMatch: true,
          feedback: 'Yes! Watching you crochet little loops is peak cute.',
        },
        {
          id: 'b',
          label: 'Competitive chainsaw sculpting',
          isMatch: false,
          feedback: 'Respectable backup career, but definitely crocheting.',
        },
        {
          id: 'c',
          label: 'Alphabetizing rocks by weight',
          isMatch: false,
          feedback: 'Chaotic, yes, accurate, no — yarn wins every time.',
        },
      ],
    },
    {
      id: 'q7',
      prompt: 'Where are we planning to go together in just two days?',
      options: [
        {
          id: 'a',
          label: 'A tax seminar',
          isMatch: false,
          feedback: 'If I ever take you to a tax seminar on a date, break up with me.',
        },
        {
          id: 'b',
          label: 'The Aquarium!',
          isMatch: true,
          feedback: 'Blue lights, glowing fish, and holding your hand the whole time. 💙',
        },
        {
          id: 'c',
          label: 'Mars (via bicycle)',
          isMatch: false,
          feedback: 'Long commute! Let us stick to the aquarium first.',
        },
      ],
    },
    {
      id: 'q8',
      prompt: 'Which two destinations sit at the top of our dream future list?',
      options: [
        {
          id: 'a',
          label: 'Visiting Switzerland & living in Japan',
          isMatch: true,
          feedback: 'Snowy peaks + our future life in Japan. Counting down until we go.',
        },
        {
          id: 'b',
          label: 'Living inside an IKEA showroom',
          isMatch: false,
          feedback: 'Free meatballs would slap, but Switzerland & Japan win easily.',
        },
        {
          id: 'c',
          label: 'Camping forever in a library',
          isMatch: false,
          feedback: 'Too quiet for your chaotic energy — Japan & Switzerland wait for us!',
        },
      ],
    },
    {
      id: 'q9',
      prompt: 'What is my completely unromantic-yet-most-romantic line to you?',
      options: [
        {
          id: 'a',
          label: '"Greetings, esteemed colleague"',
          isMatch: false,
          feedback: 'Blocked immediately.',
        },
        {
          id: 'b',
          label: '"Love u dumbass"',
          isMatch: true,
          feedback: '10/10. Love u dumbass — now and forever.',
        },
        {
          id: 'c',
          label: '"May your calendar remain optimized"',
          isMatch: false,
          feedback: 'Never let me talk like a spreadsheet.',
        },
      ],
    },
  ],
  resultTiers: [
    {
      minScore: 8,
      title: 'Certified Soulmate 💙',
      message:
        'Practically psychic. You know our story, our inside jokes, and our future by heart — potato perfection.',
    },
    {
      minScore: 5,
      title: 'Carrot-Approved Favorite Potato',
      message:
        'Only missed a few decoys because they were funny — you still aced every part of us.',
    },
    {
      minScore: 0,
      title: 'Chaotic Cutie (Honorary Pass)',
      message:
        'Clicked the funny buttons on purpose, did you? Good thing you are way too cute to ever lose points.',
    },
  ],
};
