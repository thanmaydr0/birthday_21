import { motion } from 'framer-motion';
import { Compass } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getChapterById, getChapters } from '@/app/chapters';
import { Button, Divider, GlassCard, Reveal, Sparkle, SplitText } from '@/components/ui';
import { APP_SHELL_COPY } from '@/content/config';
import { useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';

function AstronautHeartIllustration() {
  return (
    <svg
      viewBox="0 0 140 120"
      role="img"
      aria-label={APP_SHELL_COPY.notFound.astronautAlt}
      className="mx-auto h-28 w-32 overflow-visible drop-shadow-[0_0_24px_rgba(125,211,252,0.38)]"
    >
      <defs>
        <linearGradient id="astroVisor" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#2A1B5C" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="astroSuit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FBF6EE" />
          <stop offset="100%" stopColor="#DDD3E8" />
        </linearGradient>
      </defs>

      {/* Tiny trailing tether + blue heart satellite */}
      <path
        d="M16 86 C 32 72, 42 74, 54 64"
        fill="none"
        stroke="rgba(242, 200, 121, 0.55)"
        strokeWidth="1.6"
        strokeDasharray="3 4"
      />
      <path
        d="M14 82 C 14 78, 19 78, 19 82 C 19 78, 24 78, 24 82 C 24 87, 19 90, 19 90 C 19 90, 14 87, 14 82 Z"
        fill="#7DD3FC"
      />

      {/* Oxygen backpack */}
      <rect x="48" y="54" width="44" height="32" rx="10" fill="#B9A6FF" opacity="0.45" />

      {/* Cute floating heart-helmet & spacesuit body */}
      <rect
        x="52"
        y="58"
        width="36"
        height="34"
        rx="14"
        fill="url(#astroSuit)"
        stroke="#F6E3C5"
        strokeWidth="1.5"
      />
      {/* Heart chest patch */}
      <path
        d="M66 73 C 66 70, 70 70, 70 73 C 70 70, 74 70, 74 73 C 74 77, 70 79.5, 70 79.5 C 70 79.5, 66 77, 66 73 Z"
        fill="#FF5FA2"
      />

      {/* Arms waving */}
      <path
        d="M52 68 C 42 66, 38 58, 43 52"
        fill="none"
        stroke="#FBF6EE"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M88 68 C 98 62, 102 52, 96 47"
        fill="none"
        stroke="#FBF6EE"
        strokeWidth="6.5"
        strokeLinecap="round"
      />

      {/* Little boots */}
      <rect x="57" y="90" width="10" height="10" rx="5" fill="#F2C879" />
      <rect x="73" y="90" width="10" height="10" rx="5" fill="#F2C879" />

      {/* Heart-shaped astronaut helmet */}
      <path
        d="M70 22 C 62 12, 46 16, 46 31 C 46 47, 70 59, 70 59 C 70 59, 94 47, 94 31 C 94 16, 78 12, 70 22 Z"
        fill="url(#astroSuit)"
        stroke="#F2C879"
        strokeWidth="1.8"
      />
      {/* Starlight visor */}
      <path
        d="M70 27 C 64 20, 52 23, 52 33 C 52 44, 70 52, 70 52 C 70 52, 88 44, 88 33 C 88 23, 76 20, 70 27 Z"
        fill="url(#astroVisor)"
      />
      {/* Visor reflection highlight */}
      <path
        d="M58 29 C 56 32, 57 37, 60 40"
        fill="none"
        stroke="rgba(255,255,255,0.65)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Micro stars around helmet */}
      <circle cx="108" cy="28" r="2.2" fill="#F2C879" />
      <circle cx="32" cy="36" r="1.8" fill="#E8A0A8" />
    </svg>
  );
}

/**
 * "Lost in space" 404 fallback page with a drifting astronaut-heart and home navigation.
 */
export default function NotFoundPage() {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const homeRoute = getChapterById('home')?.route ?? getChapters()[0]?.route ?? '/';
  const { code, title, message, secondaryNote, returnHomeCta } = APP_SHELL_COPY.notFound;

  return (
    <main
      id="main-content"
      className="min-h-dvh-safe relative flex items-center justify-center px-5 py-16"
    >
      <div className="w-full max-w-md">
        <Reveal direction="up">
          <GlassCard tilt glow="gold" padding="lg" className="text-center">
            <motion.div
              animate={
                reducedMotion
                  ? undefined
                  : { y: [-6, 6, -6], rotate: [-2.5, 2.5, -2.5] }
              }
              transition={
                reducedMotion
                  ? undefined
                  : { duration: 5.2, repeat: Infinity, ease: 'easeInOut' }
              }
              className="mb-3"
            >
              <AstronautHeartIllustration />
            </motion.div>

            <div className="mb-2 flex items-center justify-center gap-2 text-xs tracking-[0.28em] text-warm-gold uppercase">
              <Sparkle size="xs" tone="gold" />
              <span>{code}</span>
              <Sparkle size="xs" tone="blue" delaySeconds={0.8} />
            </div>

            <SplitText
              as="h1"
              text={title}
              by="word"
              shimmer
              trigger="mount"
              className="font-display text-4xl font-semibold italic sm:text-5xl"
            />

            <Divider className="my-5" />

            <p className="mx-auto max-w-sm text-sm leading-relaxed text-ink-secondary sm:text-base">
              {message}
            </p>
            <p className="font-hand mt-2 text-lg text-rose-gold">{secondaryNote}</p>

            <div className="mt-7 flex justify-center">
              <Button
                variant="glow"
                leftIcon={<Compass className="h-4 w-4" />}
                onClick={() => {
                  audioEngine.playSfx('whoosh');
                  void navigate(homeRoute);
                }}
              >
                {returnHomeCta}
              </Button>
            </div>
          </GlassCard>
        </Reveal>
      </div>
    </main>
  );
}
