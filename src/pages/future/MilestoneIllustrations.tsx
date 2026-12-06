import type { MilestoneIllustrationId } from '@/content/future';

export interface MilestoneIllustrationProps {
  kind: MilestoneIllustrationId;
}

/**
 * Custom celestial line-art SVG emblem for each future milestone along the sky road.
 */
export function MilestoneIllustration({ kind }: MilestoneIllustrationProps) {
  switch (kind) {
    case 'aquarium':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <defs>
            <linearGradient id="msAqua" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#B9A6FF" stopOpacity="0.7" />
            </linearGradient>
          </defs>
          <rect
            x="10"
            y="14"
            width="44"
            height="36"
            rx="12"
            fill="rgba(125, 211, 252, 0.1)"
            stroke="url(#msAqua)"
            strokeWidth="1.6"
          />
          <path
            d="M12 27 C 20 23, 28 31, 36 27 C 43 24, 49 28, 52 26"
            fill="none"
            stroke="#7DD3FC"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M23 39 C 28 34, 35 34, 39 39 C 35 44, 28 44, 23 39 Z"
            fill="rgba(125, 211, 252, 0.35)"
            stroke="#F6E3C5"
            strokeWidth="1.2"
          />
          <path d="M39 39 L 45 35 L 44 43 Z" fill="#7DD3FC" opacity="0.8" />
          <circle cx="20" cy="21" r="1.5" fill="#F2C879" />
          <circle cx="44" cy="20" r="1.2" fill="#7DD3FC" />
        </svg>
      );
    case 'treats':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <circle
            cx="26"
            cy="34"
            r="12"
            fill="rgba(232, 160, 168, 0.22)"
            stroke="#E8A0A8"
            strokeWidth="1.6"
          />
          <circle
            cx="26"
            cy="34"
            r="4.2"
            fill="#0A0614"
            stroke="#F6E3C5"
            strokeWidth="1.3"
          />
          <path
            d="M36 42 C 36 31, 41 26, 46 21 C 51 26, 56 31, 56 42 Z"
            fill="rgba(242, 200, 121, 0.18)"
            stroke="#F2C879"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M41 28 L 46 21 L 51 28" fill="none" stroke="#F6E3C5" strokeWidth="1.2" />
          <circle cx="21" cy="27" r="1.2" fill="#7DD3FC" />
          <circle cx="31" cy="28" r="1.1" fill="#F2C879" />
          <circle cx="46" cy="14" r="1.4" fill="#FF5FA2" />
        </svg>
      );
    case 'crochet':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <circle
            cx="30"
            cy="35"
            r="14"
            fill="rgba(125, 211, 252, 0.16)"
            stroke="#7DD3FC"
            strokeWidth="1.6"
          />
          <path
            d="M20 27 C 27 32, 34 26, 42 32 M18 35 C 26 40, 35 33, 43 38 M21 43 C 28 46, 35 41, 40 44"
            fill="none"
            stroke="#F6E3C5"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M17 50 L 49 16 C 51 14, 53 16, 51 19"
            fill="none"
            stroke="#F2C879"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="46" cy="46" r="1.5" fill="#7DD3FC" />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <circle
            cx="32"
            cy="32"
            r="17"
            fill="rgba(185, 166, 255, 0.12)"
            stroke="#B9A6FF"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <path
            d="M32 14 L 36 28 L 50 32 L 36 36 L 32 50 L 28 36 L 14 32 L 28 28 Z"
            fill="rgba(242, 200, 121, 0.25)"
            stroke="#F2C879"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="32" r="2.5" fill="#7DD3FC" />
        </svg>
      );
    case 'switzerland':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <path
            d="M10 47 L 25 22 L 35 37 L 43 26 L 55 47 Z"
            fill="rgba(125, 211, 252, 0.18)"
            stroke="#7DD3FC"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M20 30 L 25 22 L 30 30 L 27 28 L 25 31 L 23 28 Z"
            fill="#FBF6EE"
          />
          <path d="M39 32 L 43 26 L 47 32 L 44 30 L 42 32 Z" fill="#FBF6EE" />
          <circle cx="49" cy="18" r="2.2" fill="#F2C879" />
          <circle cx="17" cy="18" r="1.2" fill="#F6E3C5" />
        </svg>
      );
    case 'japan':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <circle cx="32" cy="24" r="9" fill="rgba(255, 95, 162, 0.22)" />
          <path
            d="M15 21 C 25 24, 39 24, 49 21"
            fill="none"
            stroke="#E8A0A8"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M19 28 H 45 M24 22 V 48 M40 22 V 48"
            fill="none"
            stroke="#F2C879"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path d="M32 21 V 28" stroke="#F6E3C5" strokeWidth="1.5" />
          <circle cx="14" cy="15" r="1.2" fill="#7DD3FC" />
          <circle cx="51" cy="16" r="1.3" fill="#F6E3C5" />
        </svg>
      );
    case 'rings':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
          <circle
            cx="26"
            cy="35"
            r="11"
            fill="none"
            stroke="#F2C879"
            strokeWidth="1.8"
          />
          <circle
            cx="38"
            cy="35"
            r="11"
            fill="none"
            stroke="#E8A0A8"
            strokeWidth="1.8"
          />
          <path
            d="M32 15 L 34 20 L 39 22 L 34 24 L 32 29 L 30 24 L 25 22 L 30 20 Z"
            fill="#7DD3FC"
          />
          <circle cx="18" cy="20" r="1.2" fill="#F6E3C5" />
          <circle cx="47" cy="21" r="1.2" fill="#F2C879" />
        </svg>
      );
  }
}
