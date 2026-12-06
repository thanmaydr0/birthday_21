import type { ChapterMood } from '@/lib/mood';

export interface DesignMoodPreset {
  id: string;
  label: string;
  mood: ChapterMood;
}

export interface DesignShowcaseCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  moodBarTitle: string;
  moodPresets: readonly DesignMoodPreset[];
  sections: {
    palette: { title: string; subtitle: string };
    typography: {
      title: string;
      displaySample: string;
      displayItalicSample: string;
      handwritingSample: string;
      bodySample: string;
    };
    buttons: {
      title: string;
      glowLabel: string;
      glassLabel: string;
      ghostLabel: string;
      toastMessage: string;
      iconLabels: {
        sparkle: string;
        heart: string;
        sound: string;
      };
      tooltipText: string;
    };
    cards: {
      title: string;
      tiltCardTitle: string;
      tiltCardTag: string;
      tiltCardBody: string;
      staticCardTitle: string;
      staticCardBody: string;
    };
    motion: {
      title: string;
      splitWordsLabel: string;
      splitCharsLabel: string;
      revealCaption: string;
      progressLabel: string;
      progressCaption: string;
    };
    overlays: {
      title: string;
      openModalLabel: string;
      openSheetLabel: string;
      triggerToastLabel: string;
      modalTitle: string;
      modalDescription: string;
      modalBody: string;
      modalConfirmLabel: string;
      sheetTitle: string;
      sheetDescription: string;
      sheetBody: string;
      toastTitle: string;
      toastDescription: string;
    };
  };
  swatches: ReadonlyArray<{
    name: string;
    hex: string;
    cssVar: string;
    swatchClass: string;
  }>;
}

export const DESIGN_SHOWCASE_COPY: DesignShowcaseCopy = {
  eyebrow: 'Design System · Dev Only',
  title: 'Written in the Stars',
  subtitle:
    'Visual tokens, typography, glass surfaces, and celestial micro-interactions crafted for Neha.',
  moodBarTitle: 'Runtime Chapter Mood',
  moodPresets: [
    {
      id: 'midnight-gold',
      label: 'Midnight Gold',
      mood: {
        bgStart: '#0A0614',
        bgMid: '#1B1030',
        bgEnd: '#2A1B5C',
        accent: '#F2C879',
        secondary: '#E8A0A8',
        glow: 'rgba(242, 200, 121, 0.24)',
        nebula: 'rgba(255, 95, 162, 0.14)',
      },
    },
    {
      id: 'rose-nebula',
      label: 'Rose Nebula',
      mood: {
        bgStart: '#100616',
        bgMid: '#241034',
        bgEnd: '#3A184A',
        accent: '#E8A0A8',
        secondary: '#FF5FA2',
        glow: 'rgba(232, 160, 168, 0.28)',
        nebula: 'rgba(255, 95, 162, 0.22)',
      },
    },
    {
      id: 'sapphire-blue',
      label: 'Blue Heart',
      mood: {
        bgStart: '#060A18',
        bgMid: '#101B3B',
        bgEnd: '#1B2A5C',
        accent: '#B9A6FF',
        secondary: '#F6E3C5',
        glow: 'rgba(185, 166, 255, 0.26)',
        nebula: 'rgba(110, 155, 255, 0.2)',
      },
    },
  ],
  sections: {
    palette: {
      title: 'Celestial Palette',
      subtitle: 'Nine tokens anchored in midnight plum, warm gold, and blush.',
    },
    typography: {
      title: 'Typography',
      displaySample: 'Twenty-One Orbits',
      displayItalicSample: 'and every sky leads back to you',
      handwritingSample: 'love u dumbass — carrot',
      bodySample:
        'Clean, legible DM Sans at comfortable measure for late-night phone reading under the covers.',
    },
    buttons: {
      title: 'Buttons, Icons & Tooltips',
      glowLabel: 'Ignite Starlight',
      glassLabel: 'Open Envelope',
      ghostLabel: 'Drift Softly',
      toastMessage: 'Starlight ripple triggered',
      iconLabels: {
        sparkle: 'Wish on a star',
        heart: 'Blue heart favorite',
        sound: 'Ambient audio',
      },
      tooltipText: 'Magnetic on desktop, sparkles on tap',
    },
    cards: {
      title: 'Glass Surfaces & 3D Tilt',
      tiltCardTitle: 'Interactive Tilt Card',
      tiltCardTag: 'Pointer + Gyroscope',
      tiltCardBody:
        'Moves gently with your cursor or phone tilt, framed by a hairline champagne gradient border.',
      staticCardTitle: 'Calm Reading Panel',
      staticCardBody:
        'High-contrast surface for longer letters and quiet moments, keeping text crisp at AA+ contrast.',
    },
    motion: {
      title: 'SplitText, Reveal & ProgressRing',
      splitWordsLabel: 'Written across a quiet winter sky',
      splitCharsLabel: 'December Seven',
      revealCaption: 'Staggered reveals glide smoothly and collapse cleanly when reduced motion is on.',
      progressLabel: 'Stars Collected',
      progressCaption: '7 / 10 constellations lit',
    },
    overlays: {
      title: 'Modal, Mobile Sheet & Toast',
      openModalLabel: 'Open Modal',
      openSheetLabel: 'Open Mobile Sheet',
      triggerToastLabel: 'Show Toast',
      modalTitle: 'Accessible Focus-Trapped Modal',
      modalDescription: 'Press Escape or click outside to close.',
      modalBody:
        'Focus stays cleanly trapped inside while open and returns to the trigger button when closed.',
      modalConfirmLabel: 'Got it',
      sheetTitle: 'Swipe-to-Close Sheet',
      sheetDescription: 'Drag the handle downward on touch screens.',
      sheetBody:
        'Designed for thumb-friendly reach on 390px screens with safe-area bottom padding built in.',
      toastTitle: 'Constellation Saved',
      toastDescription: 'Your preference stayed safe in local storage.',
    },
  },
  swatches: [
    { name: 'Midnight', hex: '#0A0614', cssVar: '--color-midnight', swatchClass: 'bg-midnight' },
    { name: 'Deep Plum', hex: '#1B1030', cssVar: '--color-deep-plum', swatchClass: 'bg-deep-plum' },
    { name: 'Indigo', hex: '#2A1B5C', cssVar: '--color-indigo', swatchClass: 'bg-indigo' },
    { name: 'Rose Gold', hex: '#E8A0A8', cssVar: '--color-rose-gold', swatchClass: 'bg-rose-gold' },
    { name: 'Blush', hex: '#F7CFD3', cssVar: '--color-blush', swatchClass: 'bg-blush' },
    { name: 'Champagne', hex: '#F6E3C5', cssVar: '--color-champagne', swatchClass: 'bg-champagne' },
    { name: 'Warm Gold', hex: '#F2C879', cssVar: '--color-warm-gold', swatchClass: 'bg-warm-gold' },
    {
      name: 'Aurora Magenta',
      hex: '#FF5FA2',
      cssVar: '--color-aurora-magenta',
      swatchClass: 'bg-aurora-magenta',
    },
    {
      name: 'Soft Lavender',
      hex: '#B9A6FF',
      cssVar: '--color-soft-lavender',
      swatchClass: 'bg-soft-lavender',
    },
  ],
};
