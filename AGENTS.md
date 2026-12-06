You are the lead engineer AND creative director for a one-of-a-kind romantic birthday website for my girlfriend. Her birthday is 7 December and it must be finished and perfect. Quality bar: an award-winning, Awwwards-level experience. Not a template, not a "Valentine's card". Think of a short interactive film she can explore.

FIRST ACTION: Save this entire message verbatim as `AGENTS.md` in the project root. Every future task in this workspace must start by reading `AGENTS.md`. Then create the folder structure below, but do not build features yet. Reply with a short plan and wait for my next prompt.

## 1. Emotional goal
- Within 10 seconds of opening, she should smile and tear up. After that she should want to explore every page.
- The tone is tender, playful, a little cinematic. Never cheesy, never corporate, never cliche "Roses are red" territory.
- Copy is written in MY voice ("I") addressed to HER ("you").

## 2. Concept: "Written in the Stars"
- The whole site is a night-sky universe. Every page is a "chapter", represented by a constellation.
- Palette (define as CSS variables and Tailwind tokens):
  - midnight #0A0614, deep plum #1B1030, indigo #2A1B5C
  - rose gold #E8A0A8, blush #F7CFD3, champagne #F6E3C5, warm gold #F2C879
  - aurora magenta #FF5FA2, soft lavender #B9A6FF
- Typography (self-host via @fontsource packages, never a CDN):
  - Display: Cormorant Garamond or Fraunces (elegant serif, italics for emotion)
  - Handwriting: Caveat, Homemade Apple or Pinyon Script (letters, captions, signature)
  - UI: DM Sans or Inter
- Visual language: glassmorphism panels with soft inner glow, film grain overlay, lens-bloom highlights, gradient text with shimmer, thin gold line art, generous whitespace, big expressive type.
- Motion principles: slow and luxurious easing (custom cubic-bezier tokens), staggered reveals, parallax depth, everything responds to touch and pointer, nothing jarring. Every interactive element has hover, active and focus states.

## 3. Audience and devices
- One person. She will most likely open it on her PHONE (design mobile-first at 360-430px width, with safe-area insets and 100dvh), but it must also look stunning at 1440px, 1920px and 4K.
- Must work in Chrome, Safari (iOS) and Firefox.

## 4. Tech stack (install the latest mutually compatible stable versions; do not pin old versions)
- Vite + React + TypeScript (strict mode, no `any`)
- Tailwind CSS
- React Router with **HashRouter** (the site will be deployed to a plain static host)
- Framer Motion (UI and page transitions)
- GSAP + ScrollTrigger (scroll storytelling)
- Lenis (smooth scroll, integrated with ScrollTrigger)
- three + @react-three/fiber + @react-three/drei (3D scenes; postprocessing bloom only on high-quality devices)
- Zustand (app state), canvas-confetti, howler (or raw WebAudio), matter-js (physics, only if needed)
- Build tools for assets: sharp, exifr, heic-convert (Node scripts)
- ESLint + Prettier
You may substitute a library only if there is a real compatibility problem. Explain why in `NOTES.md`.

## 5. Architecture rules
- Folder structure:
  - `src/app/` (router, shell, providers, `chapters.ts` registry)
  - `src/pages/` (one folder per chapter)
  - `src/components/ui/` (design-system primitives)
  - `src/components/fx/` (backdrop, cursor, particles, transitions)
  - `src/content/` (ALL copy and data: `story.ts`, `letter.ts`, `reasons.ts`, `coupons.ts`, `future.ts`, `quiz.ts`, `config.ts`, photo manifests)
  - `src/hooks/`, `src/lib/`, `src/styles/`, `scripts/`, `public/`
- **Chapter registry** (`src/app/chapters.ts`): every page registers itself with id, route, title, subtitle, constellation shape, mood colors and icon. Navigation, the home hub and the tour are generated from this registry. If a chapter is not registered or not built yet, it silently does not appear. Nothing may break if a page is missing.
- ALL copy lives in `src/content/`. Never hardcode text in components. No lorem ipsum, ever.
- If the Personalization Sheet is missing information, write tasteful, warm, NON-specific copy and log the gap in `TODO_FOR_USER.md`. **Never invent specific facts** (dates, places, events, pet names). Use only what the sheet says.
- Code-split every route (React.lazy). Keep components small and typed.

## 6. Privacy rules
- Her photos never leave this machine during development: no uploading to third-party services, no external image APIs, no analytics, no trackers.
- Strip GPS and other EXIF location data from all processed images.
- Add `<meta name="robots" content="noindex,nofollow">` and a `robots.txt` that disallows everything.
- Never modify or delete files in `C:/potato/photos` (read-only source).

## 7. Quality bar
- Zero TypeScript errors, zero ESLint errors, zero console errors or warnings in the browser.
- 60fps animations on a mid-range phone. Adaptive quality manager: reduce particles, DPR and effects automatically on weak devices.
- Respect `prefers-reduced-motion` with graceful, still-beautiful alternatives.
- Accessible: semantic HTML, keyboard navigation, visible focus, AA text contrast, alt text, aria-labels.
- Graceful fallbacks: no WebGL, blocked audio, denied microphone, missing photos, disabled localStorage.

## 8. Working process for every task
1. Read `AGENTS.md`. 2. Write a short plan. 3. Implement. 4. Run `npm run typecheck`, `npm run lint` and `npm run build` and fix everything. 5. Open the dev server in the browser and verify the new work visually at 390x844 and 1440x900. Fix visual bugs before reporting. 6. Finish with a summary: files created, what to check manually, anything left in `TODO_FOR_USER.md`.
Do not ask me questions unless you are truly blocked. Make good decisions and note them in `NOTES.md`.

## 9. Pages (chapters) planned
Gate (envelope and intro), Home (universe hub), Our Story, Gallery, Reasons I Love You, Letters (love letter and "Open When" envelopes), Birthday Cake and Wish, Games, Future and Coupons, Finale ("The Last Star"), Secret page, 404 ("Lost in space").

## 10. Personalization Sheet (I have filled this in; use it as the single source of truth)
- Her name / nicknames I call her:  name is Neha, i call her potato
- My name / what she calls me:  my name is Thanmay, she calls me carrot
- Age she is turning: 21
- Date we met / first date / became a couple (YYYY-MM-DD):  2026-01-21
- How we met (3-6 real sentences): we met in college, slowly turning from friends to then couple
- Key memories for the timeline (date, what happened, why it mattered; 5-10 of them): 
  1.  our first date
  2. our first kiss
  3. my birthday
  4. our first sex
- Inside jokes, catchphrases, pet names, funny recurring things: i call her dumbass
- Things she loves (foods, colors, songs, shows, animals, places, hobbies):  she likes momos, donuts, kinder joy, kitkat, color she likes blue, blue hearts, hobbies she does crotcheting
- Things I love about her (10+ specific ones, not "you're beautiful"): she is funny and cute
i love spending time with her
she is very playful and energetic
she is smart
- The one thing I most want her to hear: i am gonna marry her one day
- Dreams and plans for our future: visiting switzerland together, living in japan
- Coupon ideas (dates, favors, treats I will actually give): i will give her any treat she wants, and we are planning to go to a aquarium together 2 days later
- Songs that remind me of her (titles only; I will supply the audio files): NA
- Language(s) for pet names or "I love you": love u dumbass
- Tone mix (playful / tender / poetic, in percent): playful - 30%, tender or romantic - 40%, poetic - 30%
- Photos or topics to EXCLUDE (exes, embarrassing shots, certain people, certain places): no u choose the best ones out of 100 in the folder
- Optional extras I will add: music at `C:/potato/music/`,
