export type CouponAccent = 'blue' | 'gold' | 'rose' | 'lavender';

export interface BirthdayCoupon {
  id: string;
  ticketNumber: string;
  badge: string;
  title: string;
  description: string;
  expires: string;
  accent: CouponAccent;
}

export interface CouponsCopy {
  heading: string;
  subheading: string;
  redeemedCountPrefix: string;
  redeemedCountOf: string;
  redeemedCountSuffix: string;
  scratchHint: string;
  scratchProgressLabel: string;
  revealButtonLabel: string;
  redeemButtonLabel: string;
  redeemedStampText: string;
  alreadyRedeemedNote: string;
  redeemToastTitle: string;
  redeemToastBody: string;
  allRedeemedBanner: string;
  coupons: readonly BirthdayCoupon[];
}

export const COUPONS_COPY: CouponsCopy = {
  heading: 'Your Birthday Wallet',
  subheading:
    'Scratch away the starlight foil—or tap Reveal—to claim each pass. Show carrot anytime to cash one in.',
  redeemedCountPrefix: '',
  redeemedCountOf: 'of',
  redeemedCountSuffix: 'redeemed',
  scratchHint: 'Rub with your finger or mouse to reveal',
  scratchProgressLabel: 'scratched',
  revealButtonLabel: 'Reveal coupon',
  redeemButtonLabel: 'Redeem now',
  redeemedStampText: 'REDEEMED',
  alreadyRedeemedNote: 'Stamped & promised forever',
  redeemToastTitle: 'Coupon stamped!',
  redeemToastBody: 'Consider it officially promised, potato (+10 love points).',
  allRedeemedBanner:
    'Every ticket claimed—carrot’s schedule is officially wide open for momos, donuts, blue aquariums, and spoiling you.',
  coupons: [
    {
      id: 'coupon-aquarium',
      ticketNumber: 'NO. 01 · 💙',
      badge: 'Planned Date',
      title: 'The Aquarium Trip Pass',
      description:
        'Good for our aquarium date two days from now (plus every blue-lit tank selfie and slow stroll you want—zero rushing).',
      expires: 'Expires: Never',
      accent: 'blue',
    },
    {
      id: 'coupon-any-treat',
      ticketNumber: 'NO. 02 · ★',
      badge: 'Blank Check',
      title: 'Any Treat You Want, Anytime',
      description:
        'I meant what I said: name whatever food, sweet, or tiny craving pops into your head and it is yours, zero questions asked.',
      expires: 'Expires: Never',
      accent: 'gold',
    },
    {
      id: 'coupon-momos-donuts',
      ticketNumber: 'NO. 03 · 🥟',
      badge: 'Comfort Combo',
      title: 'Emergency Momos & Donuts Run',
      description:
        'Bad day, tired after college, or sudden craving? Cash this in for hot momos followed by donuts, delivered with a hug.',
      expires: 'Expires: Never',
      accent: 'rose',
    },
    {
      id: 'coupon-kinder-kitkat',
      ticketNumber: 'NO. 04 · 🍫',
      badge: 'Sweet Stash',
      title: 'Kinder Joy & KitKat Refill',
      description:
        'Good for your favorite Kinder Joy surprises and crispy KitKat breaks whenever your snack drawer runs dangerously low.',
      expires: 'Expires: Never',
      accent: 'blue',
    },
    {
      id: 'coupon-crochet-night',
      ticketNumber: 'NO. 05 · 🧶',
      badge: 'Cozy Hour',
      title: 'Crochet & Spoiled-Potato Night',
      description:
        'Sit back with your yarn and hooks while I bring the drinks, put on whatever you pick, and act as your official moral support.',
      expires: 'Expires: Never',
      accent: 'lavender',
    },
    {
      id: 'coupon-potato-wins',
      ticketNumber: 'NO. 06 · 🥕',
      badge: 'Royal Pardon',
      title: 'Potato Automatically Wins',
      description:
        'Use once during any playful debate: wave this pass, whisper "love u dumbass," and carrot immediately surrenders.',
      expires: 'Expires: Never',
      accent: 'gold',
    },
  ],
};
