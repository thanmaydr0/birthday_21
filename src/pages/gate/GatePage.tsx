import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { SITE_CONFIG } from '@/content/config';
import { useReducedMotion } from '@/hooks';
import { useProgress } from '@/lib/progress';
import { CountdownGate } from './CountdownGate';
import { IntroCinematic } from './IntroCinematic';
import { WaxSealEnvelope } from './WaxSealEnvelope';
import { WelcomeBackGate } from './WelcomeBackGate';

type GateMode = 'countdown' | 'envelope' | 'welcomeBack' | 'intro';

function hasIntroParam(routerSearch: string): boolean {
  if (typeof window === 'undefined') return false;
  const topQuery = new URLSearchParams(window.location.search);
  const hashQuery = new URLSearchParams(routerSearch);
  return topQuery.get('intro') === '1' || hashQuery.get('intro') === '1';
}

/**
 * Entry Gate page (`/`): countdown or sealed wax envelope, first-visit intro cinematic, and warp into `/home`.
 */
export default function GatePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const seenIntro = useProgress((s) => s.seenIntro);
  const setSeenIntro = useProgress((s) => s.setSeenIntro);

  const forceIntroReplay = hasIntroParam(location.search);
  const unlockMs = useMemo(() => new Date(SITE_CONFIG.unlockAt).getTime(), []);
  const [countdownDone, setCountdownDone] = useState(
    () => SITE_CONFIG.forceUnlock || Date.now() >= unlockMs,
  );
  const [modeOverride, setModeOverride] = useState<GateMode | null>(null);

  const mode: GateMode =
    modeOverride ??
    (!countdownDone
      ? 'countdown'
      : forceIntroReplay
        ? 'envelope'
        : seenIntro
          ? 'welcomeBack'
          : 'envelope');

  const goHome = useCallback(() => {
    setSeenIntro(true);
    void navigate('/home');
  }, [navigate, setSeenIntro]);

  return (
    <main
      id="main-content"
      className="min-h-dvh-safe relative flex w-full items-center justify-center overflow-hidden py-10"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.02 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="w-full"
        >
          {mode === 'countdown' ? (
            <CountdownGate
              targetTimestampMs={unlockMs}
              onUnlocked={() => setCountdownDone(true)}
            />
          ) : null}

          {mode === 'envelope' ? (
            <WaxSealEnvelope onOpened={() => setModeOverride('intro')} />
          ) : null}

          {mode === 'welcomeBack' ? (
            <WelcomeBackGate
              onEnterHome={goHome}
              onReplayIntro={() => setModeOverride('intro')}
            />
          ) : null}

          {mode === 'intro' ? <IntroCinematic onComplete={goHome} /> : null}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
