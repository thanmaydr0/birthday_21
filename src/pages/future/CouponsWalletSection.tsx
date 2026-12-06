import { Ticket } from 'lucide-react';
import { GlassCard, ProgressRing, Reveal } from '@/components/ui';
import { COUPONS_COPY } from '@/content/coupons';
import { useProgress } from '@/lib/progress';
import { ScratchCouponCard } from './ScratchCouponCard';

/**
 * Cosmic birthday coupon wallet with scratch-off passes and live redeemed counter.
 */
export function CouponsWalletSection() {
  const redeemedCouponIds = useProgress((s) => s.redeemedCouponIds);

  const totalCoupons = COUPONS_COPY.coupons.length;
  const redeemedCount = COUPONS_COPY.coupons.filter((c) =>
    redeemedCouponIds.includes(c.id),
  ).length;
  const percent = totalCoupons > 0 ? Math.round((redeemedCount / totalCoupons) * 100) : 0;
  const allRedeemed = totalCoupons > 0 && redeemedCount === totalCoupons;

  return (
    <section aria-labelledby="coupons-wallet-heading">
      <div className="mb-8 flex flex-col items-center gap-4 text-center">
        <Reveal>
          <h2
            id="coupons-wallet-heading"
            className="font-display text-3xl font-semibold text-champagne sm:text-4xl"
          >
            {COUPONS_COPY.heading}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
            {COUPONS_COPY.subheading}
          </p>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="inline-flex items-center gap-3 rounded-full border border-warm-gold/35 bg-deep-plum/70 px-4 py-2 shadow-glow-gold backdrop-blur-md">
            <ProgressRing value={percent} size={34} strokeWidth={3} />
            <div className="flex items-center gap-1.5 text-xs font-medium text-champagne sm:text-sm">
              <Ticket className="h-4 w-4 text-warm-gold" />
              <span className="tabular-nums">
                {COUPONS_COPY.redeemedCountPrefix}
                {redeemedCount} {COUPONS_COPY.redeemedCountOf} {totalCoupons}{' '}
                {COUPONS_COPY.redeemedCountSuffix}
              </span>
            </div>
          </div>
        </Reveal>
      </div>

      {allRedeemed ? (
        <Reveal className="mb-8">
          <GlassCard
            glow="gold"
            padding="md"
            className="mx-auto max-w-2xl border-warm-gold/45 text-center"
          >
            <p className="font-display text-lg text-champagne italic sm:text-xl">
              {COUPONS_COPY.allRedeemedBanner}
            </p>
          </GlassCard>
        </Reveal>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2">
        {COUPONS_COPY.coupons.map((coupon, idx) => (
          <Reveal key={coupon.id} staggerIndex={idx % 4}>
            <ScratchCouponCard coupon={coupon} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
