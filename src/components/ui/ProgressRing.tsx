import { useId } from 'react';
import { useReducedMotion } from '@/hooks';
import { cn } from '@/lib/cn';

export interface ProgressRingProps {
  /** Progress value between 0 and 100 */
  value: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  showValue?: boolean;
  className?: string;
}

/**
 * Animated SVG circular progress ring with warm-gold to rose-gold gradient stroke.
 */
export function ProgressRing({
  value,
  size = 84,
  strokeWidth = 5,
  label,
  showValue = true,
  className,
}: ProgressRingProps) {
  const gradientId = useId();
  const reducedMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      style={{ width: size, height: size }}
      className={cn('relative inline-flex items-center justify-center', className)}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F2C879" />
            <stop offset="55%" stopColor="#E8A0A8" />
            <stop offset="100%" stopColor="#FF5FA2" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(246, 227, 197, 0.14)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: reducedMotion
              ? 'none'
              : 'stroke-dashoffset 850ms cubic-bezier(0.22, 1, 0.36, 1)',
            filter: 'drop-shadow(0 0 6px rgba(242, 200, 121, 0.45))',
          }}
        />
      </svg>
      {showValue ? (
        <span className="font-display absolute text-lg font-semibold tracking-wide text-champagne">
          {Math.round(clamped)}%
        </span>
      ) : null}
    </div>
  );
}
