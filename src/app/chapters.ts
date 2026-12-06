import { type ComponentType, lazy, type LazyExoticComponent } from 'react';
import { CAKE_COPY } from '@/content/cake';
import { FINALE_COPY } from '@/content/finale';
import { FUTURE_COPY } from '@/content/future';
import { GALLERY_COPY } from '@/content/gallery';
import { GAMES_COPY } from '@/content/games';
import { GATE_COPY } from '@/content/gate';
import { HOME_COPY } from '@/content/home';
import { LETTERS_COPY } from '@/content/letter';
import { REASONS_COPY } from '@/content/reasons';
import { SECRET_COPY } from '@/content/secret';
import { STORY_COPY } from '@/content/story';
import { type ChapterMood, DEFAULT_MOOD } from '@/lib/mood';

export type ChapterId =
  | 'gate'
  | 'home'
  | 'story'
  | 'gallery'
  | 'reasons'
  | 'letters'
  | 'cake'
  | 'games'
  | 'future'
  | 'finale'
  | 'secret';

export type ChapterIconName =
  | 'mail'
  | 'sparkles'
  | 'compass'
  | 'camera'
  | 'heart'
  | 'scroll'
  | 'cake'
  | 'gamepad'
  | 'plane'
  | 'star'
  | 'lock';

export interface ConstellationStar {
  /** Normalized 0-100 coordinate inside a constellation box */
  x: number;
  y: number;
  size?: number;
}

export interface ConstellationShape {
  stars: readonly ConstellationStar[];
  /** Index pairs connecting stars with thin gold lines */
  edges: ReadonlyArray<readonly [number, number]>;
}

export interface ChapterDefinition {
  id: ChapterId;
  order: number;
  route: string;
  title: string;
  subtitle: string;
  constellation: ConstellationShape;
  mood: ChapterMood;
  icon: ChapterIconName;
  /** Hide from primary constellation navigation / tour (e.g., Gate or Secret) */
  hiddenFromNav?: boolean;
  loader: () => Promise<{ default: ComponentType }>;
}

/**
 * Central chapter registry.
 * Pages register here once built; unbuilt chapters are absent so navigation and tours never break.
 */
const REGISTERED_CHAPTERS: readonly ChapterDefinition[] = [
  {
    id: 'gate',
    order: 0,
    route: '/',
    title: GATE_COPY.chapterTitle,
    subtitle: GATE_COPY.chapterSubtitle,
    constellation: {
      stars: [
        { x: 50, y: 20, size: 3 },
        { x: 25, y: 48, size: 2 },
        { x: 50, y: 78, size: 2.5 },
        { x: 75, y: 48, size: 2 },
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 0],
      ],
    },
    mood: DEFAULT_MOOD,
    icon: 'mail',
    hiddenFromNav: true,
    loader: () => import('@/pages/gate/GatePage'),
  },
  {
    id: 'home',
    order: 1,
    route: '/home',
    title: HOME_COPY.chapterTitle,
    subtitle: HOME_COPY.chapterSubtitle,
    constellation: {
      stars: [
        { x: 50, y: 28, size: 3.2 },
        { x: 24, y: 44, size: 2.4 },
        { x: 34, y: 76, size: 2.2 },
        { x: 66, y: 76, size: 2.2 },
        { x: 76, y: 44, size: 2.4 },
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 0],
      ],
    },
    mood: {
      bgStart: '#0A0614',
      bgMid: '#1B1030',
      bgEnd: '#2A1B5C',
      accent: '#F2C879',
      secondary: '#E8A0A8',
      glow: 'rgba(242, 200, 121, 0.28)',
      nebula: 'rgba(255, 95, 162, 0.16)',
    },
    icon: 'sparkles',
    loader: () => import('@/pages/home/HomePage'),
  },
  {
    id: 'story',
    order: 2,
    route: '/story',
    title: STORY_COPY.chapterTitle,
    subtitle: STORY_COPY.chapterSubtitle,
    constellation: {
      stars: [
        { x: 18, y: 74, size: 2.2 },
        { x: 35, y: 52, size: 2.6 },
        { x: 52, y: 60, size: 2.4 },
        { x: 68, y: 36, size: 2.8 },
        { x: 84, y: 24, size: 3.2 },
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
      ],
    },
    mood: {
      bgStart: '#070918',
      bgMid: '#12193B',
      bgEnd: '#1E2A63',
      accent: '#7DD3FC',
      secondary: '#F2C879',
      glow: 'rgba(125, 211, 252, 0.25)',
      nebula: 'rgba(185, 166, 255, 0.16)',
    },
    icon: 'compass',
    loader: () => import('@/pages/story/StoryPage'),
  },
  {
    id: 'gallery',
    order: 3,
    route: '/gallery',
    title: GALLERY_COPY.chapterTitle,
    subtitle: GALLERY_COPY.chapterSubtitle,
    constellation: {
      stars: [
        { x: 22, y: 30, size: 2.6 },
        { x: 54, y: 20, size: 3.1 },
        { x: 78, y: 42, size: 2.5 },
        { x: 66, y: 74, size: 2.8 },
        { x: 30, y: 68, size: 2.3 },
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 0],
      ],
    },
    mood: {
      bgStart: '#0D071A',
      bgMid: '#21133C',
      bgEnd: '#371D5C',
      accent: '#E8A0A8',
      secondary: '#F2C879',
      glow: 'rgba(232, 160, 168, 0.28)',
      nebula: 'rgba(255, 95, 162, 0.18)',
    },
    icon: 'camera',
    loader: () => import('@/pages/gallery/GalleryPage'),
  },
  {
    id: 'reasons',
    order: 4,
    route: '/reasons',
    title: REASONS_COPY.chapterTitle,
    subtitle: REASONS_COPY.chapterSubtitle,
    constellation: {
      stars: [
        { x: 50, y: 34, size: 3.0 },
        { x: 30, y: 24, size: 2.3 },
        { x: 22, y: 46, size: 2.5 },
        { x: 50, y: 78, size: 3.1 },
        { x: 78, y: 46, size: 2.5 },
        { x: 70, y: 24, size: 2.3 },
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 5],
        [5, 0],
      ],
    },
    mood: {
      bgStart: '#11071A',
      bgMid: '#261139',
      bgEnd: '#3E1B54',
      accent: '#FF5FA2',
      secondary: '#F2C879',
      glow: 'rgba(255, 95, 162, 0.28)',
      nebula: 'rgba(242, 200, 121, 0.16)',
    },
    icon: 'heart',
    loader: () => import('@/pages/reasons/ReasonsPage'),
  },
  {
    id: 'letters',
    order: 5,
    route: '/letters',
    title: LETTERS_COPY.chapterTitle,
    subtitle: LETTERS_COPY.chapterSubtitle,
    constellation: {
      stars: [
        { x: 20, y: 30, size: 2.5 },
        { x: 80, y: 30, size: 2.5 },
        { x: 50, y: 54, size: 3.1 },
        { x: 20, y: 74, size: 2.3 },
        { x: 80, y: 74, size: 2.3 },
      ],
      edges: [
        [0, 1],
        [0, 2],
        [1, 2],
        [0, 3],
        [1, 4],
        [3, 4],
      ],
    },
    mood: {
      bgStart: '#12081B',
      bgMid: '#26143A',
      bgEnd: '#3B1E4E',
      accent: '#F6E3C5',
      secondary: '#E8A0A8',
      glow: 'rgba(246, 227, 197, 0.28)',
      nebula: 'rgba(232, 160, 168, 0.18)',
    },
    icon: 'scroll',
    loader: () => import('@/pages/letters/LettersPage'),
  },
  {
    id: 'cake',
    order: 6,
    route: '/cake',
    title: CAKE_COPY.chapterTitle,
    subtitle: CAKE_COPY.chapterSubtitle,
    constellation: {
      stars: [
        { x: 50, y: 20, size: 3.1 },
        { x: 32, y: 42, size: 2.4 },
        { x: 68, y: 42, size: 2.4 },
        { x: 24, y: 74, size: 2.6 },
        { x: 76, y: 74, size: 2.6 },
      ],
      edges: [
        [0, 1],
        [0, 2],
        [1, 2],
        [1, 3],
        [2, 4],
        [3, 4],
      ],
    },
    mood: {
      bgStart: '#140818',
      bgMid: '#291233',
      bgEnd: '#411A49',
      accent: '#F2C879',
      secondary: '#FF5FA2',
      glow: 'rgba(242, 200, 121, 0.34)',
      nebula: 'rgba(255, 95, 162, 0.22)',
    },
    icon: 'cake',
    loader: () => import('@/pages/cake/CakePage'),
  },
  {
    id: 'games',
    order: 7,
    route: '/games',
    title: GAMES_COPY.chapterTitle,
    subtitle: GAMES_COPY.chapterSubtitle,
    constellation: {
      stars: [
        { x: 24, y: 36, size: 2.5 },
        { x: 50, y: 20, size: 3.1 },
        { x: 76, y: 36, size: 2.5 },
        { x: 64, y: 74, size: 2.7 },
        { x: 36, y: 74, size: 2.7 },
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 0],
      ],
    },
    mood: {
      bgStart: '#080A1D',
      bgMid: '#161B44',
      bgEnd: '#25286B',
      accent: '#7DD3FC',
      secondary: '#FF5FA2',
      glow: 'rgba(125, 211, 252, 0.3)',
      nebula: 'rgba(255, 95, 162, 0.2)',
    },
    icon: 'gamepad',
    loader: () => import('@/pages/games/GamesPage'),
  },
  {
    id: 'future',
    order: 8,
    route: '/future',
    title: FUTURE_COPY.chapterTitle,
    subtitle: FUTURE_COPY.chapterSubtitle,
    constellation: {
      stars: [
        { x: 18, y: 66, size: 2.3 },
        { x: 38, y: 48, size: 2.5 },
        { x: 56, y: 56, size: 2.4 },
        { x: 74, y: 34, size: 2.8 },
        { x: 84, y: 20, size: 3.3 },
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
      ],
    },
    mood: {
      bgStart: '#070B19',
      bgMid: '#131D3B',
      bgEnd: '#1E2D58',
      accent: '#7DD3FC',
      secondary: '#F2C879',
      glow: 'rgba(125, 211, 252, 0.28)',
      nebula: 'rgba(242, 200, 121, 0.16)',
    },
    icon: 'plane',
    loader: () => import('@/pages/future/FuturePage'),
  },
  {
    id: 'finale',
    order: 9,
    route: '/finale',
    title: FINALE_COPY.chapterTitle,
    subtitle: FINALE_COPY.chapterSubtitle,
    constellation: {
      stars: [
        { x: 50, y: 16, size: 3.6 },
        { x: 30, y: 38, size: 2.5 },
        { x: 70, y: 38, size: 2.5 },
        { x: 20, y: 66, size: 2.6 },
        { x: 80, y: 66, size: 2.6 },
        { x: 50, y: 86, size: 3.1 },
      ],
      edges: [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 4],
        [3, 5],
        [4, 5],
        [1, 2],
      ],
    },
    mood: {
      bgStart: '#060411',
      bgMid: '#181036',
      bgEnd: '#2B1650',
      accent: '#F2C879',
      secondary: '#FF5FA2',
      glow: 'rgba(242, 200, 121, 0.36)',
      nebula: 'rgba(255, 95, 162, 0.22)',
    },
    icon: 'star',
    loader: () => import('@/pages/finale/FinalePage'),
  },
  {
    id: 'secret',
    order: 10,
    route: '/secret',
    title: SECRET_COPY.chapterTitle,
    subtitle: SECRET_COPY.chapterSubtitle,
    constellation: {
      stars: [
        { x: 50, y: 24, size: 3.2 },
        { x: 34, y: 48, size: 2.5 },
        { x: 66, y: 48, size: 2.5 },
        { x: 50, y: 74, size: 2.8 },
      ],
      edges: [
        [0, 1],
        [1, 3],
        [3, 2],
        [2, 0],
      ],
    },
    mood: {
      bgStart: '#050714',
      bgMid: '#10183A',
      bgEnd: '#1E2758',
      accent: '#7DD3FC',
      secondary: '#E8A0A8',
      glow: 'rgba(125, 211, 252, 0.32)',
      nebula: 'rgba(232, 160, 168, 0.16)',
    },
    icon: 'lock',
    hiddenFromNav: true,
    loader: () => import('@/pages/secret/SecretPage'),
  },
];

const lazyCache = new Map<ChapterId, LazyExoticComponent<ComponentType>>();

/**
 * Returns chapters visible in navigation, hub, and guided tour, sorted by order.
 */
export function getChapters(): readonly ChapterDefinition[] {
  return [...REGISTERED_CHAPTERS]
    .filter((chapter) => !chapter.hiddenFromNav)
    .sort((a, b) => a.order - b.order);
}

/**
 * Returns every registered chapter (including hidden/gate/secret routes) for routing.
 */
export function getAllChapters(): readonly ChapterDefinition[] {
  return [...REGISTERED_CHAPTERS].sort((a, b) => a.order - b.order);
}

/**
 * Finds a registered chapter by id.
 */
export function getChapterById(id: ChapterId): ChapterDefinition | undefined {
  return REGISTERED_CHAPTERS.find((chapter) => chapter.id === id);
}

/**
 * Finds a registered chapter matching the current router pathname.
 */
export function getChapterByRoute(pathname: string): ChapterDefinition | undefined {
  return REGISTERED_CHAPTERS.find((chapter) => chapter.route === pathname);
}

/**
 * Returns the next navigable chapter in the tour after `id`, or undefined at the end.
 */
export function getNext(id: ChapterId): ChapterDefinition | undefined {
  const navChapters = getChapters();
  const idx = navChapters.findIndex((chapter) => chapter.id === id);
  if (idx === -1 || idx >= navChapters.length - 1) return undefined;
  return navChapters[idx + 1];
}

/**
 * Returns the previous navigable chapter in the tour before `id`, or undefined at the start.
 */
export function getPrev(id: ChapterId): ChapterDefinition | undefined {
  const navChapters = getChapters();
  const idx = navChapters.findIndex((chapter) => chapter.id === id);
  if (idx <= 0) return undefined;
  return navChapters[idx - 1];
}

/**
 * Returns a memoized React.lazy component for a registered chapter.
 */
export function getLazyChapterComponent(
  chapter: ChapterDefinition,
): LazyExoticComponent<ComponentType> {
  const cached = lazyCache.get(chapter.id);
  if (cached) return cached;
  const created = lazy(chapter.loader);
  lazyCache.set(chapter.id, created);
  return created;
}
