import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { GlassCard, Reveal, Sparkle } from '@/components/ui';
import { FUTURE_COPY, type PromiseLine } from '@/content/future';
import { useReducedMotion } from '@/hooks';

function ParallaxPromiseCard({
  item,
  index,
}: {
  item: PromiseLine;
  index: number;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });

  const shift = index % 2 === 0 ? 14 : -14;
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    reducedMotion ? [0, 0] : [shift, -shift],
  );

  return (
    <div ref={cardRef} className="relative">
      <motion.div style={{ y }}>
        <Reveal direction="up" staggerIndex={index % 4}>
          <GlassCard
            padding="md"
            className="border-champagne/18 bg-deep-plum/55 backdrop-blur-lg"
          >
            <div className="flex items-start gap-4">
              <span className="font-display text-2xl font-semibold text-warm-gold/80 tabular-nums sm:text-3xl">
                {item.numberLabel}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm leading-relaxed text-ink-primary sm:text-base">
                  {item.text}
                </p>
                <p className="font-hand mt-1.5 text-lg text-rose-gold">{item.note}</p>
              </div>
              <Sparkle
                size="xs"
                tone={index % 3 === 0 ? 'blue' : index % 2 === 0 ? 'gold' : 'blush'}
                className="mt-1 shrink-0"
              />
            </div>
          </GlassCard>
        </Reveal>
      </motion.div>
    </div>
  );
}

/**
 * Scroll-parallax column of honest, specific promises addressed to Neha.
 */
export function PromisesSection() {
  const { heading, subheading, signatureLine, items } = FUTURE_COPY.promises;

  return (
    <section aria-labelledby="promises-heading" className="mx-auto max-w-3xl">
      <div className="mb-8 text-center">
        <Reveal>
          <h2
            id="promises-heading"
            className="font-display text-3xl font-semibold text-champagne sm:text-4xl"
          >
            {heading}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-ink-secondary sm:text-base">
            {subheading}
          </p>
        </Reveal>
      </div>

      <div className="space-y-4">
        {items.map((item, idx) => (
          <ParallaxPromiseCard key={item.id} item={item} index={idx} />
        ))}
      </div>

      <Reveal delay={0.12}>
        <p className="font-hand mt-8 text-center text-2xl text-warm-gold sm:text-3xl">
          {signatureLine}
        </p>
      </Reveal>
    </section>
  );
}
