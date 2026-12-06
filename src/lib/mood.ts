import { create } from 'zustand';

export interface ChapterMood {
  bgStart: string;
  bgMid: string;
  bgEnd: string;
  accent: string;
  secondary: string;
  glow: string;
  nebula: string;
}

export const DEFAULT_MOOD: ChapterMood = {
  bgStart: '#0A0614',
  bgMid: '#1B1030',
  bgEnd: '#2A1B5C',
  accent: '#F2C879',
  secondary: '#E8A0A8',
  glow: 'rgba(242, 200, 121, 0.24)',
  nebula: 'rgba(255, 95, 162, 0.14)',
};

interface MoodStoreState {
  mood: ChapterMood;
  setMood: (mood: ChapterMood) => void;
}

export const useMoodStore = create<MoodStoreState>((set) => ({
  mood: DEFAULT_MOOD,
  setMood: (mood) => set({ mood }),
}));

/**
 * Applies a chapter mood to CSS variables AND updates the reactive backdrop store.
 */
export function applyChapterMood(mood: ChapterMood): void {
  useMoodStore.getState().setMood(mood);
  if (typeof document === 'undefined') return;
  const root = document.documentElement.style;
  root.setProperty('--mood-bg-start', mood.bgStart);
  root.setProperty('--mood-bg-mid', mood.bgMid);
  root.setProperty('--mood-bg-end', mood.bgEnd);
  root.setProperty('--mood-accent', mood.accent);
  root.setProperty('--mood-secondary', mood.secondary);
  root.setProperty('--mood-glow', mood.glow);
  root.setProperty('--mood-nebula', mood.nebula);
}
