# Engineering & Creative Notes

## Foundation Decisions
- **Tailwind CSS v4 (`@tailwindcss/vite`)**: Using CSS-first `@theme` tokens alongside `:root` CSS variables in `src/styles/tokens.css` so runtime chapter mood switching (`--mood-*`) works instantaneously without class recompilation.
- **React 19 + R3F v9**: Installed latest mutually compatible versions (`react@19.x`, `@react-three/fiber@9.x`, `@react-three/drei@10.x`, `@react-three/postprocessing@3.x`) without pinning old versions.
- **Self-hosted Fonts**: Using `@fontsource/cormorant-garamond`, `@fontsource/caveat`, and `@fontsource/dm-sans` (`latin` subsets) directly imported in `src/main.tsx`. Zero external CDN font requests.
- **Film Grain**: Lightweight inline SVG `feTurbulence` data-URI overlay (`.film-grain-overlay`) to avoid loading heavy PNG textures on mobile.
- **Dev Routes Tree-Shaking**: `/__design`, `/__photos`, and `/__lab` (`src/app/DesignShowcase.tsx`, `PhotoContactSheet.tsx`, `GlobalLabPage.tsx`, `labFixtures.ts`) are gated behind `import.meta.env.DEV` so Rollup/Rolldown completely omits them from production bundles.
- **Apple Touch Icon**: Generated `public/apple-touch-icon.png` (180x180) from `public/icon.svg` via `sharp` for reliable iOS home-screen rendering alongside the inline SVG favicon.

## Photo & Media Pipeline Decisions
- **EXIF & Privacy**: `scripts/ingest-photos.mjs` applies EXIF orientation via `sharp().rotate()`, extracts only capture date via `exifr`, converts to sRGB, and writes WebP (`480`, `960`, `1600`, no upscaling) with zero metadata (verified `null` via `exifr` on output WebPs).
- **Caching & Curation**: Content-hashed SHA-256 cache (`scripts/.photos-cache.json`) keeps re-runs at ~1s across 100 photos. Selected 40 distinct images out of 100 (`PHOTO_CURATION_REPORT.md`) with 60 burst duplicates/edge-photobomb frames excluded and user overrides supported via `src/content/photo-overrides.ts`.

## Persistent Global Universe Decisions
- **CosmosBackdrop & Lazy Bloom**: Built a persistent fixed R3F canvas (`CosmosScene3D`) with a custom FBM nebula gradient shader, GPU-instanced 3-depth twinkling starfield, drifting dust, and shooting stars. `BloomEffect` (`@react-three/postprocessing`) is lazy-loaded only on `high` quality devices without reduced motion, while `CosmosFallback2D` handles WebGL-disabled environments or context loss.
- **Deterministic Star Distributions**: Used a deterministic seeded PRNG (`seededUnit`) inside `useMemo` in `CosmosScene3D` for React 19 Compiler purity compliance and reproducible starfields.
- **Audio Engine**: Built `CosmosAudioEngine` (`src/lib/audio/AudioEngine.ts`) using WebAudio + `AnalyserNode` for a real-time procedural Fmaj9/Cmaj7/G6/Dm9 ambient score, bell plucks, 6 synthesized UI SFX (`chime`, `whoosh`, `pop`, `sparkle`, `paper`, `puff`), smooth ducking, and automatic switchover to `Howler` if files are added to `C:/potato/music/` or `C:/potato/audio/`.
- **Resilience & State**: `useProgress` persists visited chapters, seen intro, discovered secrets, favorites, love points, and audio mute state through a quota/private-mode-safe `localStorage` fallback.

## Reasons Jar Physics Decision
- **Custom Canvas Physics over `matter-js`**: Implemented lightweight custom 2D circle-in-vessel physics (`ReasonsJarCanvas.tsx`) instead of pulling `matter-js` (~85 kB). Gives curved apothecary jar neck bounds, direct pointer/shake impulses, glowing heart/star DPR rendering, and clean automatic fallback to a Framer Motion swipeable card stack (`ReasonsSwipeStack.tsx`) on low-tier / reduced-motion devices.
