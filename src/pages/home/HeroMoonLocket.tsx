import { motion } from 'framer-motion';
import { SmartImage, Sparkle } from '@/components/ui';
import { HOME_COPY } from '@/content/home';
import { usePhotos, useReducedMotion } from '@/hooks';

/**
 * Hero portrait of Neha presented inside a softly floating, astrolabe-haloed circular moon locket.
 */
export function HeroMoonLocket() {
  const photosApi = usePhotos();
  const reducedMotion = useReducedMotion();
  const heroPhoto = photosApi.hero();

  if (!heroPhoto) return null;

  return (
    <div className="relative mx-auto flex flex-col items-center">
      <motion.div
        animate={reducedMotion ? { y: 0 } : { y: [0, -7, 0] }}
        transition={{
          duration: 6.5,
          repeat: reducedMotion ? 0 : Infinity,
          ease: 'easeInOut',
        }}
        className="relative flex h-56 w-56 items-center justify-center sm:h-72 sm:w-72"
      >
        {/* Soft moon aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-5 rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(circle, rgba(242,200,121,0.34) 0%, rgba(232,160,168,0.22) 48%, transparent 72%)',
          }}
        />

        {/* Rotating thin gold astrolabe rings */}
        <motion.svg
          viewBox="0 0 240 240"
          aria-hidden="true"
          animate={reducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 68, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none absolute -inset-3 h-[calc(100%+1.5rem)] w-[calc(100%+1.5rem)]"
        >
          <circle
            cx="120"
            cy="120"
            r="112"
            fill="none"
            stroke="rgba(242, 200, 121, 0.35)"
            strokeWidth="0.9"
            strokeDasharray="3 5"
          />
          <circle
            cx="120"
            cy="120"
            r="104"
            fill="none"
            stroke="rgba(232, 160, 168, 0.25)"
            strokeWidth="0.7"
          />
          <circle cx="120" cy="8" r="2.8" fill="#F2C879" />
          <circle cx="224" cy="120" r="2.2" fill="#E8A0A8" />
        </motion.svg>

        {/* Circular Masked Portrait */}
        <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-warm-gold/45 p-1.5 shadow-[0_0_40px_-4px_rgba(242,200,121,0.42)] backdrop-blur-sm">
          <div className="h-full w-full overflow-hidden rounded-full border border-champagne/25">
            <SmartImage
              photo={heroPhoto}
              alt={HOME_COPY.heroLocketAlt}
              priority
              aspectRatio={1}
              sizes="(max-width: 640px) 224px, 288px"
              className="h-full w-full rounded-full"
            />
          </div>
        </div>

        {/* Accent sparkles */}
        <Sparkle
          size="md"
          tone="gold"
          className="absolute -top-1 right-6"
        />
        <Sparkle
          size="sm"
          tone="blush"
          delaySeconds={1.1}
          className="absolute bottom-4 left-2"
        />
      </motion.div>

      <p className="font-hand mt-4 text-xl text-rose-gold sm:text-2xl">
        {HOME_COPY.heroLocketCaption}
      </p>
    </div>
  );
}
