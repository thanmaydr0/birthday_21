import { AnimatePresence, motion } from 'framer-motion';
import { lazy, Suspense, useEffect, useState } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import {
  type ChapterDefinition,
  getAllChapters,
  getChapterByRoute,
  getLazyChapterComponent,
} from '@/app/chapters';
import {
  CosmosBackdrop,
  CursorAndTouchFX,
  PageTransitionOverlay,
  SecretUnlockManager,
  SmoothScrollManager,
} from '@/components/fx';
import { Navigation, Sparkle, StarlightLoader, useToast } from '@/components/ui';
import { APP_SHELL_COPY } from '@/content/config';
import { UNIVERSE_COPY } from '@/content/universe';
import { useReducedMotion } from '@/hooks';
import { useQualityMonitor } from '@/hooks/useQuality';
import { audioEngine } from '@/lib/audio';
import { applyChapterMood, DEFAULT_MOOD } from '@/lib/mood';
import { useProgress } from '@/lib/progress';
import { subscribeSecretDiscoveries } from '@/lib/secrets';

const NotFoundPage = lazy(() => import('@/app/NotFoundPage'));
const DesignShowcase = import.meta.env.DEV
  ? lazy(() => import('@/app/DesignShowcase'))
  : null;
const PhotoContactSheet = import.meta.env.DEV
  ? lazy(() => import('@/app/PhotoContactSheet'))
  : null;
const GlobalLabPage = import.meta.env.DEV
  ? lazy(() => import('@/app/GlobalLabPage'))
  : null;
const LabAlphaRoute = import.meta.env.DEV
  ? lazy(() =>
      import('@/app/GlobalLabPage').then((m) => ({
        default: () => <m.LabDummyRoute variant="alpha" />,
      })),
    )
  : null;
const LabBetaRoute = import.meta.env.DEV
  ? lazy(() =>
      import('@/app/GlobalLabPage').then((m) => ({
        default: () => <m.LabDummyRoute variant="beta" />,
      })),
    )
  : null;

function RouteLoadingFallback() {
  return (
    <div className="min-h-dvh-safe flex flex-col items-center justify-center gap-3 px-6 text-center">
      <Sparkle size="lg" tone="gold" />
      <p className="font-display text-lg text-champagne italic">
        {APP_SHELL_COPY.loadingStarlight}
      </p>
    </div>
  );
}

function GlobalEffectsController() {
  const { pushToast } = useToast();
  useQualityMonitor();

  useEffect(() => {
    const startAudioOnGesture = () => {
      audioEngine.start();
    };
    window.addEventListener('pointerdown', startAudioOnGesture, { once: true, passive: true });
    window.addEventListener('keydown', startAudioOnGesture, { once: true });

    const unsubSecrets = subscribeSecretDiscoveries((event) => {
      audioEngine.playSfx('sparkle');
      pushToast({
        title: `${UNIVERSE_COPY.secrets.discoveredToastTitle}: ${event.secret.title}`,
        description: event.firstTime
          ? `+${event.secret.points} ${UNIVERSE_COPY.secrets.pointsSuffix}`
          : event.secret.hint,
        tone: 'star',
      });
    });

    return () => {
      window.removeEventListener('pointerdown', startAudioOnGesture);
      window.removeEventListener('keydown', startAudioOnGesture);
      unsubSecrets();
    };
  }, [pushToast]);

  return null;
}

function AnimatedRoutes() {
  const location = useLocation();
  const reducedMotion = useReducedMotion();
  const chapters = getAllChapters();
  const isLabRoute = import.meta.env.DEV && location.pathname.startsWith('/__lab');
  const [labChapters, setLabChapters] = useState<
    readonly ChapterDefinition[] | undefined
  >(undefined);

  useEffect(() => {
    if (!import.meta.env.DEV || !isLabRoute || labChapters) {
      return;
    }
    let active = true;
    void import('@/app/labFixtures').then((m) => {
      if (active) setLabChapters(m.LAB_DEMO_CHAPTERS);
    });
    return () => {
      active = false;
    };
  }, [isLabRoute, labChapters]);

  useEffect(() => {
    const activeChapter = getChapterByRoute(location.pathname);
    if (activeChapter) {
      applyChapterMood(activeChapter.mood);
      useProgress.getState().markVisited(activeChapter.id);
    } else if (!isLabRoute) {
      applyChapterMood(DEFAULT_MOOD);
    }
  }, [isLabRoute, location.pathname]);

  return (
    <>
      <Navigation
        chaptersOverride={
          isLabRoute ? labChapters : undefined
        }
      />

      <div className="relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{
              duration: reducedMotion ? 0.01 : 0.4,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <Suspense fallback={<RouteLoadingFallback />}>
              <Routes location={location}>
                {chapters.map((chapter) => {
                  const ChapterComponent = getLazyChapterComponent(chapter);
                  return (
                    <Route
                      key={chapter.id}
                      path={chapter.route}
                      element={<ChapterComponent />}
                    />
                  );
                })}
                {DesignShowcase ? (
                  <Route path="/__design" element={<DesignShowcase />} />
                ) : null}
                {PhotoContactSheet ? (
                  <Route path="/__photos" element={<PhotoContactSheet />} />
                ) : null}
                {GlobalLabPage ? (
                  <Route path="/__lab" element={<GlobalLabPage />} />
                ) : null}
                {LabAlphaRoute ? (
                  <Route path="/__lab/alpha" element={<LabAlphaRoute />} />
                ) : null}
                {LabBetaRoute ? (
                  <Route path="/__lab/beta" element={<LabBetaRoute />} />
                ) : null}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
}

/**
 * Top-level HashRouter shell with persistent backdrop, smooth scroll, navigation, and route transitions.
 */
export function AppRouter() {
  return (
    <HashRouter>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-60 focus:rounded-full focus:bg-warm-gold focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-midnight"
      >
        {APP_SHELL_COPY.skipToContent}
      </a>

      <CosmosBackdrop />
      <SmoothScrollManager />
      <GlobalEffectsController />
      <SecretUnlockManager />
      <AnimatedRoutes />
      <PageTransitionOverlay />
      <CursorAndTouchFX />
      <StarlightLoader />
    </HashRouter>
  );
}
