import type { ChapterDefinition } from '@/app/chapters';
import { GLOBAL_LAB_COPY } from '@/content/universe';
import { DEFAULT_MOOD } from '@/lib/mood';

const DummyPlaceholder = () => null;

export const LAB_DEMO_CHAPTERS: readonly ChapterDefinition[] = [
  {
    id: 'home',
    order: 1,
    route: '/__lab',
    title: 'Cosmos Lab',
    subtitle: 'Interactive test bench for backdrop, audio, transitions, and sky navigation.',
    constellation: { stars: [{ x: 20, y: 40 }, { x: 80, y: 60 }], edges: [[0, 1]] },
    mood: DEFAULT_MOOD,
    icon: 'sparkles',
    loader: () => Promise.resolve({ default: DummyPlaceholder }),
  },
  {
    id: 'story',
    order: 2,
    route: '/__lab/alpha',
    title: GLOBAL_LAB_COPY.routes.alphaTitle,
    subtitle: GLOBAL_LAB_COPY.routes.alphaSubtitle,
    constellation: { stars: [{ x: 30, y: 30 }, { x: 70, y: 70 }], edges: [[0, 1]] },
    mood: GLOBAL_LAB_COPY.moods[1]?.mood ?? DEFAULT_MOOD,
    icon: 'compass',
    loader: () => Promise.resolve({ default: DummyPlaceholder }),
  },
  {
    id: 'gallery',
    order: 3,
    route: '/__lab/beta',
    title: GLOBAL_LAB_COPY.routes.betaTitle,
    subtitle: GLOBAL_LAB_COPY.routes.betaSubtitle,
    constellation: { stars: [{ x: 25, y: 65 }, { x: 75, y: 35 }], edges: [[0, 1]] },
    mood: GLOBAL_LAB_COPY.moods[2]?.mood ?? DEFAULT_MOOD,
    icon: 'camera',
    loader: () => Promise.resolve({ default: DummyPlaceholder }),
  },
  {
    id: 'future',
    order: 4,
    route: '/__lab/alpha',
    title: 'Dream Orbit',
    subtitle: 'Preview node showing how the 4-slot mobile dock and sky chart map chapters.',
    constellation: { stars: [{ x: 40, y: 50 }, { x: 60, y: 50 }], edges: [[0, 1]] },
    mood: GLOBAL_LAB_COPY.moods[3]?.mood ?? DEFAULT_MOOD,
    icon: 'plane',
    loader: () => Promise.resolve({ default: DummyPlaceholder }),
  },
];
