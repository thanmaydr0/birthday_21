import { Canvas, useFrame } from '@react-three/fiber';
import { lazy, Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { SITE_CONFIG } from '@/content/config';
import { useQuality } from '@/hooks/useQuality';

const BloomEffect = lazy(() => import('@/components/fx/BloomEffect'));

const TOTAL_CANDLES = SITE_CONFIG.ageTurning;

const FLAME_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float sway = sin(uTime * 7.5 + uPhase) * 0.025 * uv.y;
    float gust = cos(uTime * 11.2 + uPhase * 2.0) * 0.012 * uv.y;
    pos.x += sway + gust;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FLAME_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  varying vec2 vUv;

  void main() {
    vec2 p = vec2((vUv.x - 0.5) * 2.1, vUv.y);
    float shape = 1.0 - smoothstep(0.0, 0.72 * (1.0 - p.y * 0.75), abs(p.x));
    float flicker = 0.85 + 0.15 * sin(uTime * 14.0 + uPhase);
    vec3 inner = vec3(1.0, 0.96, 0.78);
    vec3 outer = vec3(1.0, 0.55, 0.25);
    vec3 col = mix(outer, inner, smoothstep(0.05, 0.65, 1.0 - abs(p.x) - p.y * 0.2));
    float alpha = shape * smoothstep(0.0, 0.16, p.y) * smoothstep(1.0, 0.75, p.y) * flicker;
    gl_FragColor = vec4(col * 1.45, alpha);
  }
`;

interface CandlePlacement {
  x: number;
  y: number;
  z: number;
  phase: number;
  color: string;
}

function buildCandlePositions(): CandlePlacement[] {
  const colors = ['#F7CFD3', '#F2C879', '#B9A6FF', '#F6E3C5', '#7DD3FC'];
  const list: CandlePlacement[] = [];
  const innerCount = 7;
  const outerCount = TOTAL_CANDLES - innerCount;

  for (let i = 0; i < innerCount; i++) {
    const angle = (i / innerCount) * Math.PI * 2;
    list.push({
      x: Math.cos(angle) * 0.52,
      y: 1.18,
      z: Math.sin(angle) * 0.52,
      phase: i * 1.3,
      color: colors[i % colors.length] ?? '#F2C879',
    });
  }

  for (let i = 0; i < outerCount; i++) {
    const angle = (i / outerCount) * Math.PI * 2 + 0.18;
    list.push({
      x: Math.cos(angle) * 1.12,
      y: 0.64,
      z: Math.sin(angle) * 1.12,
      phase: (i + innerCount) * 1.15,
      color: colors[(i + 2) % colors.length] ?? '#F7CFD3',
    });
  }

  return list;
}

function CandleMesh({
  placement,
  lit,
}: {
  placement: CandlePlacement;
  lit: boolean;
}) {
  const flameMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const smokeRef = useRef<THREE.Mesh | null>(null);
  const smokeLifeRef = useRef(0);
  const prevLitRef = useRef(lit);

  const flameUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPhase: { value: placement.phase },
    }),
    [placement.phase],
  );

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);
    const mat = flameMatRef.current;
    if (mat && lit) {
      const uTime = mat.uniforms.uTime as THREE.IUniform<number> | undefined;
      if (uTime) uTime.value += dt;
    }

    if (prevLitRef.current && !lit) {
      smokeLifeRef.current = 1.0;
    }
    prevLitRef.current = lit;

    const smoke = smokeRef.current;
    if (smoke) {
      if (smokeLifeRef.current > 0) {
        smokeLifeRef.current = Math.max(0, smokeLifeRef.current - dt * 0.55);
        smoke.visible = true;
        smoke.position.y = 0.24 + (1 - smokeLifeRef.current) * 0.48;
        const m = smoke.material as THREE.MeshBasicMaterial;
        m.opacity = smokeLifeRef.current * 0.45;
      } else {
        smoke.visible = false;
      }
    }
  });

  return (
    <group position={[placement.x, placement.y, placement.z]}>
      {/* Wax cylinder */}
      <mesh position={[0, 0.11, 0]}>
        <cylinderGeometry args={[0.032, 0.036, 0.22, 10]} />
        <meshStandardMaterial color={placement.color} roughness={0.35} />
      </mesh>
      {/* Wick */}
      <mesh position={[0, 0.23, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.04, 6]} />
        <meshBasicMaterial color="#2A1B5C" />
      </mesh>
      {/* Animated shader flame */}
      {lit ? (
        <mesh position={[0, 0.31, 0]}>
          <planeGeometry args={[0.12, 0.19]} />
          <shaderMaterial
            ref={flameMatRef}
            vertexShader={FLAME_VERT}
            fragmentShader={FLAME_FRAG}
            uniforms={flameUniforms}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ) : null}

      {/* Smoke wisp after extinguishing */}
      <mesh ref={smokeRef} position={[0, 0.26, 0]} visible={false}>
        <sphereGeometry args={[0.045, 8, 8]} />
        <meshBasicMaterial color="#DDD3E8" transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

function ProceduralCakeGroup({
  litCount,
  cakeCut,
}: {
  litCount: number;
  cakeCut: boolean;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const sliceRef = useRef<THREE.Group | null>(null);
  const lightRef = useRef<THREE.PointLight | null>(null);

  const candles = useMemo(() => buildCandlePositions(), []);

  const dripAngles = useMemo(
    () => Array.from({ length: 18 }, (_, i) => (i / 18) * Math.PI * 2),
    [],
  );

  const berryAngles = useMemo(
    () => Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.22) * 0.18;
    }

    if (lightRef.current) {
      const targetIntensity =
        litCount > 0
          ? (litCount / TOTAL_CANDLES) * (3.6 + Math.sin(t * 9) * 0.35)
          : 0.35;
      lightRef.current.intensity += (targetIntensity - lightRef.current.intensity) * 0.12;
    }

    if (sliceRef.current) {
      const targetZ = cakeCut ? 0.55 : 0;
      const targetY = cakeCut ? 0.06 : 0;
      sliceRef.current.position.z += (targetZ - sliceRef.current.position.z) * 0.08;
      sliceRef.current.position.y += (targetY - sliceRef.current.position.y) * 0.08;
    }
  });

  useEffect(() => {
    return () => {
      // Geometries inside R3F JSX auto-dispose on Canvas unmount
    };
  }, []);

  return (
    <group ref={groupRef} position={[0, -0.55, 0]}>
      {/* Warm flickering candle light */}
      <pointLight
        ref={lightRef}
        position={[0, 1.85, 0.3]}
        color="#FFCF86"
        distance={8}
        decay={1.8}
        intensity={3.5}
      />

      {/* Dark table */}
      <mesh position={[0, -0.22, 0]} receiveShadow>
        <cylinderGeometry args={[4.5, 4.5, 0.1, 36]} />
        <meshStandardMaterial color="#120920" roughness={0.75} metalness={0.1} />
      </mesh>

      {/* Rose-gold pedestal plate */}
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[1.68, 1.45, 0.14, 42]} />
        <meshStandardMaterial color="#E8A0A8" roughness={0.26} metalness={0.72} />
      </mesh>
      <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.64, 0.035, 12, 48]} />
        <meshStandardMaterial color="#F2C879" roughness={0.22} metalness={0.8} />
      </mesh>

      {/* Bottom Tier Sponge + Frosting */}
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry
          args={[
            1.38,
            1.4,
            0.62,
            40,
            1,
            false,
            cakeCut ? 0.42 : 0,
            cakeCut ? Math.PI * 2 - 0.42 : Math.PI * 2,
          ]}
        />
        <meshStandardMaterial color="#341948" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.62, 0]}>
        <cylinderGeometry
          args={[
            1.4,
            1.4,
            0.08,
            40,
            1,
            false,
            cakeCut ? 0.42 : 0,
            cakeCut ? Math.PI * 2 - 0.42 : Math.PI * 2,
          ]}
        />
        <meshStandardMaterial color="#F6E3C5" roughness={0.22} metalness={0.08} />
      </mesh>

      {/* Sliding Cake Slice */}
      <group ref={sliceRef}>
        {cakeCut ? (
          <>
            <mesh position={[0, 0.3, 0]}>
              <cylinderGeometry args={[1.38, 1.4, 0.62, 12, 1, false, 0, 0.42]} />
              <meshStandardMaterial color="#E8A0A8" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.62, 0]}>
              <cylinderGeometry args={[1.4, 1.4, 0.08, 12, 1, false, 0, 0.42]} />
              <meshStandardMaterial color="#F6E3C5" roughness={0.22} />
            </mesh>
          </>
        ) : null}
      </group>

      {/* Frosting drips around bottom tier */}
      {dripAngles.map((angle, idx) => {
        const dripH = 0.14 + (idx % 3) * 0.07;
        return (
          <mesh
            key={idx}
            position={[Math.cos(angle) * 1.39, 0.56 - dripH * 0.4, Math.sin(angle) * 1.39]}
          >
            <capsuleGeometry args={[0.045, dripH, 6, 8]} />
            <meshStandardMaterial color="#F6E3C5" roughness={0.2} />
          </mesh>
        );
      })}

      {/* Top Tier */}
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.84, 0.86, 0.52, 36]} />
        <meshStandardMaterial color="#47205E" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.16, 0]}>
        <cylinderGeometry args={[0.86, 0.86, 0.07, 36]} />
        <meshStandardMaterial color="#F7CFD3" roughness={0.22} />
      </mesh>

      {/* Berries & gold pearls on tier 1 rim */}
      {berryAngles.map((angle, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(angle) * 1.24, 0.69, Math.sin(angle) * 1.24]}
        >
          <sphereGeometry args={[idx % 2 === 0 ? 0.065 : 0.042, 12, 12]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? '#D9436A' : '#F2C879'}
            roughness={0.25}
            metalness={idx % 2 === 0 ? 0.05 : 0.75}
          />
        </mesh>
      ))}

      {/* 21 Candles */}
      {candles.map((placement, idx) => (
        <CandleMesh
          key={idx}
          placement={placement}
          lit={idx < litCount}
        />
      ))}
    </group>
  );
}

function RoomLanterns() {
  const lanternsRef = useRef<THREE.Group | null>(null);
  const positions = useMemo<ReadonlyArray<readonly [number, number, number]>>(
    () => [
      [-2.8, 1.4, -3.5],
      [2.6, 1.7, -3.2],
      [-1.7, 2.2, -4.4],
      [1.8, 2.0, -4.1],
      [0.1, 2.4, -4.8],
    ],
    [],
  );

  useFrame(({ clock }) => {
    const grp = lanternsRef.current;
    if (!grp) return;
    const t = clock.getElapsedTime();
    grp.children.forEach((child, idx) => {
      const base = positions[idx];
      if (!base) return;
      child.position.y = base[1] + Math.sin(t * 0.7 + idx * 1.3) * 0.16;
    });
  });

  return (
    <group ref={lanternsRef}>
      {positions.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <cylinderGeometry args={[0.14, 0.11, 0.24, 12]} />
          <meshBasicMaterial color="#F2C879" transparent opacity={0.78} />
        </mesh>
      ))}
    </group>
  );
}

export interface CakeScene3DProps {
  litCount: number;
  cakeCut: boolean;
}

/**
 * Procedural 3D R3F birthday cake with 21 flickering candles, drips, berries, lanterns, and slice cut.
 */
export default function CakeScene3D({ litCount, cakeCut }: CakeScene3DProps) {
  const { dprCap, enableBloom, tier } = useQuality();

  return (
    <Canvas
      dpr={[1, dprCap]}
      camera={{ position: [0, 1.6, 4.1], fov: 44 }}
      gl={{ alpha: true, antialias: true }}
    >
      <ambientLight intensity={0.42} color="#B9A6FF" />
      <directionalLight position={[3, 4, 3]} intensity={0.75} color="#F7CFD3" />

      <ProceduralCakeGroup litCount={litCount} cakeCut={cakeCut} />
      <RoomLanterns />

      {enableBloom && tier === 'high' ? (
        <Suspense fallback={null}>
          <BloomEffect />
        </Suspense>
      ) : null}
    </Canvas>
  );
}
