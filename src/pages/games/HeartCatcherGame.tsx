import { Pause, Play, RotateCcw, Smartphone, Trophy } from 'lucide-react';
import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Button, GlassCard } from '@/components/ui';
import { GAMES_COPY } from '@/content/games';
import { useReducedMotion } from '@/hooks';
import { audioEngine } from '@/lib/audio';
import { launchConfettiCannons } from '@/lib/celebration';
import { useProgress } from '@/lib/progress';

type EntityKind = 'heart' | 'star' | 'gift' | 'cloud' | 'joke';

interface FallingEntity {
  id: number;
  kind: EntityKind;
  x: number;
  y: number;
  vy: number;
  radius: number;
  swayPhase: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

type PermissionCapableOrientation = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

const CANVAS_W = 380;
const CANVAS_H = 480;
const FIXED_DT = 1 / 60;
const ROUND_DURATION = GAMES_COPY.catcher.durationSeconds;

function vibrateShort(ms: number) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(ms);
    } catch {
      // Ignore
    }
  }
}

/**
 * Fixed-timestep 60fps canvas arcade game: catch hearts/stars/gifts, dodge clouds & inside-joke hazard.
 */
export function HeartCatcherGame({
  onScorePoints,
}: {
  onScorePoints: (pts: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();
  const catcherHighScore = useProgress((s) => s.catcherHighScore);
  const recordCatcherFinish = useProgress((s) => s.recordCatcherFinish);

  const [phase, setPhase] = useState<'idle' | 'playing' | 'paused' | 'ended'>('idle');
  const [hud, setHud] = useState({
    score: 0,
    combo: 1,
    timeLeft: ROUND_DURATION,
  });
  const [tiltState, setTiltState] = useState<'idle' | 'active' | 'unsupported'>(() => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      return 'unsupported';
    }
    const ctor = window.DeviceOrientationEvent as PermissionCapableOrientation;
    return typeof ctor.requestPermission === 'function' ? 'idle' : 'active';
  });

  const stateRef = useRef({
    basketX: CANVAS_W / 2,
    targetBasketX: CANVAS_W / 2,
    tiltVel: 0,
    keys: { left: false, right: false },
    score: 0,
    combo: 1,
    elapsed: 0,
    spawnTimer: 0,
    nextEntityId: 1,
    entities: [] as FallingEntity[],
    particles: [] as BurstParticle[],
    popups: [] as FloatingText[],
  });

  const onScorePointsRef = useRef(onScorePoints);
  useEffect(() => {
    onScorePointsRef.current = onScorePoints;
  }, [onScorePoints]);

  const finishRound = useCallback(
    (finalScore: number) => {
      const bonus = Math.max(10, Math.round(finalScore / 8));
      recordCatcherFinish(finalScore, bonus);
      onScorePointsRef.current(bonus);
      setPhase('ended');
      launchConfettiCannons(reducedMotion);
      audioEngine.playSfx('sparkle');
    },
    [recordCatcherFinish, reducedMotion],
  );

  const startNewGame = useCallback(() => {
    audioEngine.start();
    audioEngine.playSfx('chime');
    const st = stateRef.current;
    st.basketX = CANVAS_W / 2;
    st.targetBasketX = CANVAS_W / 2;
    st.tiltVel = 0;
    st.score = 0;
    st.combo = 1;
    st.elapsed = 0;
    st.spawnTimer = 0;
    st.entities = [];
    st.particles = [];
    st.popups = [];
    setHud({ score: 0, combo: 1, timeLeft: ROUND_DURATION });
    setPhase('playing');
  }, []);

  // Auto-pause when tab becomes hidden
  useEffect(() => {
    if (phase !== 'playing' || typeof document === 'undefined') return;
    const onVisibility = () => {
      if (document.hidden) {
        setPhase('paused');
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [phase]);

  // Keyboard arrow controls
  useEffect(() => {
    if (phase !== 'playing' || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') stateRef.current.keys.left = true;
      if (e.key === 'ArrowRight') stateRef.current.keys.right = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') stateRef.current.keys.left = false;
      if (e.key === 'ArrowRight') stateRef.current.keys.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [phase]);

  // Optional gyroscope tilt control
  useEffect(() => {
    if (tiltState !== 'active' || phase !== 'playing' || typeof window === 'undefined') return;
    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null) return;
      const clamped = Math.max(-28, Math.min(28, e.gamma));
      stateRef.current.tiltVel = (clamped / 28) * 320;
    };
    window.addEventListener('deviceorientation', onOrientation, { passive: true });
    return () => {
      window.removeEventListener('deviceorientation', onOrientation);
    };
  }, [phase, tiltState]);

  // Fixed-timestep loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = CANVAS_W * dpr;
    canvas.height = CANVAS_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let lastTime = performance.now();
    let accumulator = 0;
    let rafId = 0;
    let hudSyncCounter = 0;

    const stepPhysics = (dt: number) => {
      const st = stateRef.current;
      st.elapsed += dt;
      const progressRatio = Math.min(1, st.elapsed / ROUND_DURATION);

      // Update basket from keyboard / tilt / pointer target
      if (st.keys.left) st.targetBasketX -= 320 * dt;
      if (st.keys.right) st.targetBasketX += 320 * dt;
      if (Math.abs(st.tiltVel) > 12) st.targetBasketX += st.tiltVel * dt;

      st.targetBasketX = Math.max(42, Math.min(CANVAS_W - 42, st.targetBasketX));
      st.basketX += (st.targetBasketX - st.basketX) * 0.25;

      // Difficulty ramp
      const spawnInterval = 0.72 - progressRatio * 0.34;
      st.spawnTimer += dt;
      if (st.spawnTimer >= spawnInterval) {
        st.spawnTimer = 0;
        const r = Math.random();
        const hazardChance = 0.2 + progressRatio * 0.14;
        let kind: EntityKind = 'heart';
        if (r < hazardChance * 0.65) kind = 'cloud';
        else if (r < hazardChance) kind = 'joke';
        else if (r > 0.88) kind = 'gift';
        else if (r > 0.56) kind = 'star';

        st.entities.push({
          id: st.nextEntityId++,
          kind,
          x: 28 + Math.random() * (CANVAS_W - 56),
          y: -24,
          vy: (125 + Math.random() * 65) * (1 + progressRatio * 0.7),
          radius: kind === 'cloud' ? 18 : 14,
          swayPhase: Math.random() * Math.PI * 2,
        });
      }

      const basketY = CANVAS_H - 46;
      const basketHalfW = 38;

      for (let i = st.entities.length - 1; i >= 0; i--) {
        const item = st.entities[i];
        if (!item) continue;
        item.y += item.vy * dt;
        item.x += Math.sin(st.elapsed * 2 + item.swayPhase) * 18 * dt;

        // Basket collision check
        if (
          Math.abs(item.x - st.basketX) < basketHalfW + item.radius * 0.5 &&
          Math.abs(item.y - basketY) < 22
        ) {
          st.entities.splice(i, 1);

          if (item.kind === 'cloud' || item.kind === 'joke') {
            st.combo = 1;
            const penalty = item.kind === 'cloud' ? 15 : 10;
            st.score = Math.max(0, st.score - penalty);
            vibrateShort(26);
            audioEngine.playSfx('puff');
            st.popups.push({
              x: item.x,
              y: basketY - 14,
              text:
                item.kind === 'joke'
                  ? `-${penalty} ${GAMES_COPY.catcher.insideJokeHazardLabel}`
                  : `-${penalty}`,
              color: '#FF5FA2',
              life: 0.9,
            });
          } else {
            const basePts = item.kind === 'gift' ? 25 : item.kind === 'heart' ? 15 : 10;
            const gained = basePts * st.combo;
            st.score += gained;
            st.combo = Math.min(5, st.combo + 1);
            vibrateShort(10);
            audioEngine.playSfx(item.kind === 'gift' ? 'sparkle' : 'pop');
            st.popups.push({
              x: item.x,
              y: basketY - 14,
              text: `+${gained}${st.combo > 1 ? ` x${st.combo}` : ''}`,
              color: '#F2C879',
              life: 0.8,
            });

            if (!reducedMotion) {
              for (let p = 0; p < 7; p++) {
                const a = (p / 7) * Math.PI * 2;
                st.particles.push({
                  x: item.x,
                  y: basketY - 8,
                  vx: Math.cos(a) * 90,
                  vy: Math.sin(a) * 90 - 20,
                  life: 0.5,
                  color: item.kind === 'heart' ? '#7DD3FC' : '#F2C879',
                });
              }
            }
          }
          continue;
        }

        if (item.y > CANVAS_H + 30) {
          st.entities.splice(i, 1);
        }
      }

      for (let i = st.particles.length - 1; i >= 0; i--) {
        const pt = st.particles[i];
        if (!pt) continue;
        pt.life -= dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.life <= 0) st.particles.splice(i, 1);
      }

      for (let i = st.popups.length - 1; i >= 0; i--) {
        const pop = st.popups[i];
        if (!pop) continue;
        pop.life -= dt;
        pop.y -= 34 * dt;
        if (pop.life <= 0) st.popups.splice(i, 1);
      }
    };

    const drawFrame = () => {
      const st = stateRef.current;
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // Soft midnight backdrop inside arena
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      grad.addColorStop(0, 'rgba(10, 6, 20, 0.72)');
      grad.addColorStop(1, 'rgba(27, 16, 48, 0.88)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Falling items
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const item of st.entities) {
        ctx.save();
        ctx.translate(item.x, item.y);
        if (item.kind === 'heart') {
          ctx.font = '24px sans-serif';
          ctx.fillText('💙', 0, 0);
        } else if (item.kind === 'star') {
          ctx.fillStyle = '#F2C879';
          ctx.shadowColor = '#F2C879';
          ctx.shadowBlur = 10;
          ctx.font = '22px sans-serif';
          ctx.fillText('✦', 0, 0);
        } else if (item.kind === 'gift') {
          ctx.font = '24px sans-serif';
          ctx.fillText('🎁', 0, 0);
        } else if (item.kind === 'cloud') {
          ctx.font = '26px sans-serif';
          ctx.fillText('⛈️', 0, 0);
        } else {
          ctx.fillStyle = 'rgba(255, 95, 162, 0.25)';
          ctx.strokeStyle = '#FF5FA2';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(-38, -12, 76, 24, 12);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#F7CFD3';
          ctx.font = 'bold 10px sans-serif';
          ctx.fillText(GAMES_COPY.catcher.insideJokeHazardLabel, 0, 1);
        }
        ctx.restore();
      }

      // Catcher Basket (Glowing crescent star-basket)
      const by = CANVAS_H - 46;
      ctx.save();
      ctx.translate(st.basketX, by);
      const basketGrad = ctx.createLinearGradient(-38, 0, 38, 0);
      basketGrad.addColorStop(0, '#E8A0A8');
      basketGrad.addColorStop(0.5, '#F2C879');
      basketGrad.addColorStop(1, '#E8A0A8');
      ctx.fillStyle = basketGrad;
      ctx.shadowColor = 'rgba(242, 200, 121, 0.55)';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.roundRect(-38, -8, 76, 18, [4, 4, 14, 14]);
      ctx.fill();
      ctx.restore();

      // Sparkle burst particles
      for (const pt of st.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.life * 2);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Floating score text
      for (const pop of st.popups) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pop.life);
        ctx.fillStyle = pop.color;
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      if (phase === 'playing') {
        accumulator += dt;
        while (accumulator >= FIXED_DT) {
          stepPhysics(FIXED_DT);
          accumulator -= FIXED_DT;
        }

        hudSyncCounter += 1;
        if (hudSyncCounter >= 4) {
          hudSyncCounter = 0;
          const remaining = Math.max(
            0,
            Math.ceil(ROUND_DURATION - stateRef.current.elapsed),
          );
          setHud({
            score: stateRef.current.score,
            combo: stateRef.current.combo,
            timeLeft: remaining,
          });
          if (remaining <= 0) {
            finishRound(stateRef.current.score);
          }
        }
      }

      drawFrame();
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [finishRound, phase, reducedMotion]);

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'playing') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * CANVAS_W;
    stateRef.current.targetBasketX = Math.max(42, Math.min(CANVAS_W - 42, x));
  };

  const requestTiltPermission = async () => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setTiltState('unsupported');
      return;
    }
    const ctor = window.DeviceOrientationEvent as PermissionCapableOrientation;
    if (typeof ctor.requestPermission !== 'function') {
      setTiltState('active');
      return;
    }
    try {
      const res = await ctor.requestPermission();
      setTiltState(res === 'granted' ? 'active' : 'unsupported');
    } catch {
      setTiltState('unsupported');
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div className="text-center">
        <h2 className="font-display text-3xl font-semibold text-champagne">
          {GAMES_COPY.catcher.title}
        </h2>
        <p className="mt-1 text-xs text-ink-secondary sm:text-sm">
          {GAMES_COPY.catcher.subtitle}
        </p>
      </div>

      {/* HUD Bar */}
      <div className="grid grid-cols-4 gap-2 rounded-2xl border border-champagne/18 bg-deep-plum/65 p-2.5 text-center backdrop-blur-md">
        <div>
          <span className="block text-[10px] tracking-wider text-ink-muted uppercase">
            {GAMES_COPY.catcher.scoreLabel}
          </span>
          <span className="font-display text-xl font-semibold text-warm-gold tabular-nums">
            {hud.score}
          </span>
        </div>
        <div>
          <span className="block text-[10px] tracking-wider text-ink-muted uppercase">
            {GAMES_COPY.catcher.comboLabel}
          </span>
          <span className="font-display text-xl font-semibold text-rose-gold tabular-nums">
            x{hud.combo}
          </span>
        </div>
        <div>
          <span className="block text-[10px] tracking-wider text-ink-muted uppercase">
            {GAMES_COPY.catcher.timeLabel}
          </span>
          <span className="font-display text-xl font-semibold text-champagne tabular-nums">
            {hud.timeLeft}s
          </span>
        </div>
        <div>
          <span className="block text-[10px] tracking-wider text-ink-muted uppercase">
            {GAMES_COPY.catcher.highScoreLabel}
          </span>
          <span className="font-display text-xl font-semibold text-sky-300 tabular-nums">
            {Math.max(catcherHighScore, hud.score)}
          </span>
        </div>
      </div>

      {/* Canvas Arena */}
      <div className="relative mx-auto w-full max-w-[380px] overflow-hidden rounded-panel border border-champagne/25 shadow-glass">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerMove}
          onPointerMove={handlePointerMove}
          className="block aspect-[380/480] w-full touch-none select-none"
        />

        {phase === 'playing' ? (
          <button
            type="button"
            aria-label={GAMES_COPY.catcher.pausedOverlayTitle}
            onClick={() => setPhase('paused')}
            className="absolute top-3 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-champagne/25 bg-midnight/75 text-champagne backdrop-blur-md"
          >
            <Pause className="h-4 w-4" />
          </button>
        ) : null}

        {phase !== 'playing' ? (
          <div className="absolute inset-0 flex items-center justify-center bg-midnight/80 p-5 text-center backdrop-blur-md">
            {phase === 'idle' ? (
              <div className="space-y-4">
                <p className="text-xs leading-relaxed text-ink-secondary">
                  {GAMES_COPY.catcher.controlsHint}
                </p>
                <div className="flex flex-col items-center gap-2.5">
                  <Button
                    variant="glow"
                    leftIcon={<Play className="h-4 w-4" />}
                    onClick={startNewGame}
                  >
                    {GAMES_COPY.catcher.startCta}
                  </Button>
                  {tiltState === 'idle' ? (
                    <Button
                      size="sm"
                      variant="glass"
                      leftIcon={<Smartphone className="h-3.5 w-3.5" />}
                      onClick={() => {
                        void requestTiltPermission();
                      }}
                    >
                      {GAMES_COPY.catcher.tiltButtonLabel}
                    </Button>
                  ) : null}
                </div>
              </div>
            ) : phase === 'paused' ? (
              <GlassCard padding="md" className="w-full max-w-xs space-y-3">
                <h3 className="font-display text-2xl font-semibold text-champagne">
                  {GAMES_COPY.catcher.pausedOverlayTitle}
                </h3>
                <p className="text-xs text-ink-secondary">
                  {GAMES_COPY.catcher.pausedOverlayBody}
                </p>
                <Button
                  variant="glow"
                  size="sm"
                  leftIcon={<Play className="h-3.5 w-3.5" />}
                  onClick={() => setPhase('playing')}
                >
                  {GAMES_COPY.catcher.resumeCta}
                </Button>
              </GlassCard>
            ) : (
              <GlassCard glow="gold" padding="md" className="w-full max-w-xs space-y-3">
                <Trophy className="mx-auto h-7 w-7 text-warm-gold" />
                <h3 className="font-display text-2xl font-semibold text-champagne">
                  {GAMES_COPY.catcher.endMessageTitle}
                </h3>
                <p className="font-mono text-sm text-warm-gold">
                  {GAMES_COPY.catcher.scoreLabel}: {hud.score}
                </p>
                <p className="text-xs leading-relaxed text-ink-secondary">
                  {GAMES_COPY.catcher.endMessageBody}
                </p>
                <Button
                  variant="glow"
                  size="sm"
                  leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                  onClick={startNewGame}
                >
                  {GAMES_COPY.catcher.playAgainCta}
                </Button>
              </GlassCard>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
