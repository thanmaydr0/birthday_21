import { Canvas, useFrame } from '@react-three/fiber';
import { lazy, Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const BloomEffect = lazy(() => import('./BloomEffect'));
import { useReducedMotion } from '@/hooks';
import { getParallaxTarget } from '@/hooks/useMotionParallax';
import { useQuality } from '@/hooks/useQuality';
import { useMoodStore } from '@/lib/mood';

const STAR_PALETTE = [
  new THREE.Color('#F6E3C5'),
  new THREE.Color('#F2C879'),
  new THREE.Color('#F7CFD3'),
  new THREE.Color('#B9A6FF'),
  new THREE.Color('#FFFFFF'),
];

/** Deterministic 0..1 PRNG for pure render/memo star distributions */
function seededUnit(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const NEBULA_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const NEBULA_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec2 uParallax;
  uniform vec3 uColorStart;
  uniform vec3 uColorMid;
  uniform vec3 uColorEnd;
  uniform vec3 uAccent;
  uniform vec3 uSecondary;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv + uParallax * 0.03;
    float t = uTime * 0.045;
    float n1 = fbm(uv * 2.4 + vec2(t, -t * 0.7));
    float n2 = fbm(uv * 3.1 - vec2(t * 0.6, t) + n1 * 0.8);

    vec3 base = mix(uColorStart, uColorMid, smoothstep(0.1, 0.9, uv.y * 0.75 + n1 * 0.35));
    base = mix(base, uColorEnd, smoothstep(0.25, 0.95, n2 * 0.9));
    base += uSecondary * smoothstep(0.45, 0.95, n1) * 0.24;
    base += uAccent * smoothstep(0.58, 0.98, n2) * 0.16;

    float dist = distance(vUv, vec2(0.5));
    base *= 1.0 - smoothstep(0.45, 0.95, dist) * 0.38;

    gl_FragColor = vec4(base, 1.0);
  }
`;

const INSTANCED_STAR_VERT = /* glsl */ `
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aDepth;
  attribute vec3 aStarColor;

  uniform float uTime;
  uniform vec2 uParallax;

  varying vec2 vUv;
  varying float vTwinkle;
  varying vec3 vColor;

  void main() {
    vUv = uv;
    vColor = aStarColor;
    vTwinkle = 0.42 + 0.58 * (0.5 + 0.5 * sin(uTime * aSpeed + aPhase));

    vec4 worldPos = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    worldPos.x += uParallax.x * aDepth * 1.15;
    worldPos.y += uParallax.y * aDepth * 0.85;

    float scaleBoost = 0.75 + 0.35 * vTwinkle;
    vec4 mvCenter = viewMatrix * worldPos;
    mvCenter.xy += position.xy * scaleBoost * (0.4 + aDepth * 0.6);

    gl_Position = projectionMatrix * mvCenter;
  }
`;

const INSTANCED_STAR_FRAG = /* glsl */ `
  varying vec2 vUv;
  varying float vTwinkle;
  varying vec3 vColor;

  void main() {
    vec2 centered = vUv - 0.5;
    float d = length(centered) * 2.0;
    if (d > 1.0) discard;

    float core = exp(-d * d * 7.5);
    float halo = pow(max(0.0, 1.0 - d), 2.4) * 0.55;
    float flare = (exp(-abs(centered.x) * 24.0) * exp(-abs(centered.y) * 5.0) +
                   exp(-abs(centered.y) * 24.0) * exp(-abs(centered.x) * 5.0)) * 0.38;
    float alpha = (core + halo + flare) * vTwinkle;
    gl_FragColor = vec4(vColor * (1.0 + core * 0.45), alpha);
  }
`;

const DUST_VERT = /* glsl */ `
  attribute float aPhase;
  uniform float uTime;
  uniform vec2 uParallax;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += mod(uTime * 0.08 + aPhase * 2.0, 16.0) - 8.0;
    pos.x += sin(uTime * 0.18 + aPhase) * 0.45 + uParallax.x * 0.4;
    pos.y += uParallax.y * 0.35;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = 18.0 / max(1.0, -mvPos.z);
    vAlpha = 0.14 + 0.1 * sin(uTime * 0.6 + aPhase);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const DUST_FRAG = /* glsl */ `
  uniform vec3 uTint;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float soft = pow(1.0 - d, 2.2);
    gl_FragColor = vec4(uTint, soft * vAlpha);
  }
`;

function NebulaPlane({ reducedMotion }: { reducedMotion: boolean }) {
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const smoothedParallax = useRef(new THREE.Vector2(0, 0));

  const targetColors = useMemo(
    () => ({
      start: new THREE.Color(),
      mid: new THREE.Color(),
      end: new THREE.Color(),
      accent: new THREE.Color(),
      secondary: new THREE.Color(),
    }),
    [],
  );

  const initialUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uParallax: { value: new THREE.Vector2(0, 0) },
      uColorStart: { value: new THREE.Color('#0A0614') },
      uColorMid: { value: new THREE.Color('#1B1030') },
      uColorEnd: { value: new THREE.Color('#2A1B5C') },
      uAccent: { value: new THREE.Color('#F2C879') },
      uSecondary: { value: new THREE.Color('#E8A0A8') },
    }),
    [],
  );

  useFrame((_, delta) => {
    const mat = materialRef.current;
    if (!mat) return;

    const dt = Math.min(0.05, delta);
    const uTime = mat.uniforms.uTime as THREE.IUniform<number> | undefined;
    const uParallax = mat.uniforms.uParallax as THREE.IUniform<THREE.Vector2> | undefined;
    const uColorStart = mat.uniforms.uColorStart as THREE.IUniform<THREE.Color> | undefined;
    const uColorMid = mat.uniforms.uColorMid as THREE.IUniform<THREE.Color> | undefined;
    const uColorEnd = mat.uniforms.uColorEnd as THREE.IUniform<THREE.Color> | undefined;
    const uAccent = mat.uniforms.uAccent as THREE.IUniform<THREE.Color> | undefined;
    const uSecondary = mat.uniforms.uSecondary as THREE.IUniform<THREE.Color> | undefined;

    if (!reducedMotion && uTime) {
      uTime.value += dt;
    }

    const p = getParallaxTarget();
    smoothedParallax.current.x += (p.x - smoothedParallax.current.x) * 0.05;
    smoothedParallax.current.y += (p.y - smoothedParallax.current.y) * 0.05;
    uParallax?.value.copy(smoothedParallax.current);

    const mood = useMoodStore.getState().mood;
    targetColors.start.set(mood.bgStart);
    targetColors.mid.set(mood.bgMid);
    targetColors.end.set(mood.bgEnd);
    targetColors.accent.set(mood.accent);
    targetColors.secondary.set(mood.secondary);

    const lerpStep = Math.min(1, dt * 2.2);
    uColorStart?.value.lerp(targetColors.start, lerpStep);
    uColorMid?.value.lerp(targetColors.mid, lerpStep);
    uColorEnd?.value.lerp(targetColors.end, lerpStep);
    uAccent?.value.lerp(targetColors.accent, lerpStep);
    uSecondary?.value.lerp(targetColors.secondary, lerpStep);
  });

  return (
    <mesh position={[0, 0, -22]} scale={[56, 36, 1]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={NEBULA_VERT}
        fragmentShader={NEBULA_FRAG}
        uniforms={initialUniforms}
        depthWrite={false}
      />
    </mesh>
  );
}

function InstancedStarfield({
  count,
  reducedMotion,
}: {
  count: number;
  reducedMotion: boolean;
}) {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const smoothedParallax = useRef(new THREE.Vector2(0, 0));

  const { geometry, initialUniforms } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.18, 0.18);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);
    const depths = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      phases[i] = seededUnit(i * 3 + 1) * Math.PI * 2;
      speeds[i] = 0.9 + seededUnit(i * 3 + 2) * 2.0;
      const layer = i % 3;
      depths[i] = layer === 0 ? 0.35 : layer === 1 ? 0.7 : 1.15;
      const col = STAR_PALETTE[i % STAR_PALETTE.length] ?? STAR_PALETTE[0];
      if (col) {
        colors[i * 3] = col.r;
        colors[i * 3 + 1] = col.g;
        colors[i * 3 + 2] = col.b;
      }
    }

    geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
    geo.setAttribute('aSpeed', new THREE.InstancedBufferAttribute(speeds, 1));
    geo.setAttribute('aDepth', new THREE.InstancedBufferAttribute(depths, 1));
    geo.setAttribute('aStarColor', new THREE.InstancedBufferAttribute(colors, 3));

    return {
      geometry: geo,
      initialUniforms: {
        uTime: { value: 0 },
        uParallax: { value: new THREE.Vector2(0, 0) },
      },
    };
  }, [count]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const layer = i % 3;
      const z = layer === 0 ? -15 : layer === 1 ? -10 : -5;
      const spreadX = layer === 0 ? 28 : layer === 1 ? 22 : 16;
      const spreadY = layer === 0 ? 18 : layer === 1 ? 14 : 11;
      dummy.position.set(
        (seededUnit(i * 5 + 11) - 0.5) * spreadX,
        (seededUnit(i * 5 + 17) - 0.5) * spreadY,
        z,
      );
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;

    return () => {
      geometry.dispose();
    };
  }, [count, geometry]);

  useFrame((_, delta) => {
    const mat = materialRef.current;
    if (!mat) return;
    const dt = Math.min(0.05, delta);
    const uTime = mat.uniforms.uTime as THREE.IUniform<number> | undefined;
    const uParallax = mat.uniforms.uParallax as THREE.IUniform<THREE.Vector2> | undefined;

    if (!reducedMotion && uTime) {
      uTime.value += dt;
    }
    const p = getParallaxTarget();
    smoothedParallax.current.x += (p.x - smoothedParallax.current.x) * 0.06;
    smoothedParallax.current.y += (p.y - smoothedParallax.current.y) * 0.06;
    uParallax?.value.copy(smoothedParallax.current);
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, undefined, count]} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={INSTANCED_STAR_VERT}
        fragmentShader={INSTANCED_STAR_FRAG}
        uniforms={initialUniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </instancedMesh>
  );
}

function CosmicDust({
  count,
  reducedMotion,
}: {
  count: number;
  reducedMotion: boolean;
}) {
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const smoothedParallax = useRef(new THREE.Vector2(0, 0));
  const tintTarget = useMemo(() => new THREE.Color(), []);

  const { geometry, initialUniforms } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (seededUnit(i * 7 + 3) - 0.5) * 18;
      positions[i * 3 + 1] = (seededUnit(i * 7 + 5) - 0.5) * 14;
      positions[i * 3 + 2] = -4 - seededUnit(i * 7 + 9) * 8;
      phases[i] = seededUnit(i * 7 + 13) * Math.PI * 2;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    return {
      geometry: geo,
      initialUniforms: {
        uTime: { value: 0 },
        uParallax: { value: new THREE.Vector2(0, 0) },
        uTint: { value: new THREE.Color('#E8A0A8') },
      },
    };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((_, delta) => {
    const mat = materialRef.current;
    if (!mat) return;
    const dt = Math.min(0.05, delta);
    const uTime = mat.uniforms.uTime as THREE.IUniform<number> | undefined;
    const uParallax = mat.uniforms.uParallax as THREE.IUniform<THREE.Vector2> | undefined;
    const uTint = mat.uniforms.uTint as THREE.IUniform<THREE.Color> | undefined;

    if (!reducedMotion && uTime) {
      uTime.value += dt;
    }
    const p = getParallaxTarget();
    smoothedParallax.current.x += (p.x - smoothedParallax.current.x) * 0.04;
    smoothedParallax.current.y += (p.y - smoothedParallax.current.y) * 0.04;
    uParallax?.value.copy(smoothedParallax.current);

    tintTarget.set(useMoodStore.getState().mood.secondary);
    uTint?.value.lerp(tintTarget, Math.min(1, dt * 2));
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={DUST_VERT}
        fragmentShader={DUST_FRAG}
        uniforms={initialUniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function ShootingStarLayer({ enabled }: { enabled: boolean }) {
  const meshRef = useRef<THREE.Mesh | null>(null);
  const materialRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const stateRef = useRef({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    age: 0,
    duration: 1.0,
    nextAt: 2.5,
    elapsed: 0,
  });

  useFrame((_, delta) => {
    if (!enabled || !meshRef.current || !materialRef.current) return;
    const dt = Math.min(0.05, delta);
    const st = stateRef.current;
    st.elapsed += dt;

    if (!st.active && st.elapsed >= st.nextAt) {
      st.active = true;
      st.age = 0;
      st.duration = 0.85 + Math.random() * 0.35;
      st.x = -5 + Math.random() * 8;
      st.y = 2.5 + Math.random() * 3.5;
      st.vx = 9 + Math.random() * 4;
      st.vy = -(4 + Math.random() * 2.5);
      st.nextAt = st.elapsed + 5 + Math.random() * 7;
      meshRef.current.rotation.z = Math.atan2(st.vy, st.vx);
    }

    if (st.active) {
      st.age += dt;
      const progress = st.age / st.duration;
      if (progress >= 1) {
        st.active = false;
        materialRef.current.opacity = 0;
      } else {
        meshRef.current.position.set(st.x + st.vx * st.age, st.y + st.vy * st.age, -7);
        materialRef.current.opacity = Math.sin(progress * Math.PI) * 0.88;
      }
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0, -7]}>
      <planeGeometry args={[1.6, 0.032]} />
      <meshBasicMaterial
        ref={materialRef}
        color="#F6E3C5"
        transparent
        opacity={0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

export interface CosmosScene3DProps {
  onContextLost: () => void;
}

/**
 * Persistent React Three Fiber starfield, nebula shader, dust, shooting stars, and optional bloom.
 */
export default function CosmosScene3D({ onContextLost }: CosmosScene3DProps) {
  const reducedMotion = useReducedMotion();
  const { dprCap, starCount, dustCount, enableBloom, enableShootingStars, tier } =
    useQuality();

  return (
    <Canvas
      dpr={[1, dprCap]}
      camera={{ position: [0, 0, 5], fov: 55, near: 0.1, far: 60 }}
      gl={{
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (event) => {
          event.preventDefault();
          onContextLost();
        });
      }}
      className="pointer-events-none fixed inset-0 h-full w-full"
    >
      <NebulaPlane reducedMotion={reducedMotion} />
      <InstancedStarfield count={starCount} reducedMotion={reducedMotion} />
      <CosmicDust count={dustCount} reducedMotion={reducedMotion} />
      <ShootingStarLayer enabled={enableShootingStars && !reducedMotion} />

      {enableBloom && tier === 'high' && !reducedMotion ? (
        <Suspense fallback={null}>
          <BloomEffect />
        </Suspense>
      ) : null}
    </Canvas>
  );
}
