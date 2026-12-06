import { Line } from '@react-three/drei';
import { Canvas, type ThreeEvent, useFrame } from '@react-three/fiber';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { CuratedPhoto } from '@/content/photos.types';
import { useQuality } from '@/hooks/useQuality';

const BloomEffect = lazy(() => import('@/components/fx/BloomEffect'));

interface FramePlacement {
  photo: CuratedPhoto;
  position: [number, number, number];
  rotationY: number;
  width: number;
  height: number;
}

function computePlacements(photos: readonly CuratedPhoto[]): FramePlacement[] {
  return photos.map((photo, idx) => {
    const angle = idx * 0.78;
    const radius = 2.6 + (idx % 3) * 1.15;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * (radius * 0.56);
    const z = 2 - idx * 1.45;
    const aspect = Math.max(0.72, Math.min(1.38, photo.aspectRatio));
    const baseHeight = 1.65;
    return {
      photo,
      position: [x, y, z],
      rotationY: -Math.cos(angle) * 0.22,
      width: baseHeight * aspect,
      height: baseHeight,
    };
  });
}

function PhotoFrame3D({
  item,
  isFavorite,
  onHover,
  onSelect,
}: {
  item: FramePlacement;
  isFavorite: boolean;
  onHover: (photo: CuratedPhoto | null) => void;
  onSelect: (photo: CuratedPhoto) => void;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const [hovered, setHovered] = useState(false);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  const variantSrc = item.photo.variants[0]?.src ?? '';

  useEffect(() => {
    if (!variantSrc) return;
    let active = true;
    const loader = new THREE.TextureLoader();
    let loadedTex: THREE.Texture | null = null;

    loader.load(
      variantSrc,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        loadedTex = tex;
        setTexture(tex);
      },
      undefined,
      () => {
        // Ignore load errors safely
      },
    );

    return () => {
      active = false;
      loadedTex?.dispose();
    };
  }, [variantSrc]);

  useFrame(({ clock }) => {
    const g = groupRef.current;
    if (!g) return;
    const t = clock.getElapsedTime();
    const targetScale = hovered ? 1.09 : 1;
    g.scale.x += (targetScale - g.scale.x) * 0.12;
    g.scale.y += (targetScale - g.scale.y) * 0.12;
    g.position.y = item.position[1] + Math.sin(t * 0.7 + item.position[2]) * 0.08;
  });

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    onHover(item.photo);
    document.body.style.cursor = 'pointer';
  };

  const handleOut = () => {
    setHovered(false);
    onHover(null);
    document.body.style.cursor = '';
  };

  return (
    <group
      ref={groupRef}
      position={item.position}
      rotation={[0, item.rotationY, 0]}
    >
      {/* Glowing backdrop border */}
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[item.width + 0.16, item.height + 0.16]} />
        <meshBasicMaterial
          color={hovered || isFavorite ? '#F2C879' : '#E8A0A8'}
          transparent
          opacity={hovered ? 0.65 : isFavorite ? 0.42 : 0.22}
        />
      </mesh>

      {/* Photo surface */}
      <mesh
        onPointerOver={handleOver}
        onPointerOut={handleOut}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(item.photo);
        }}
      >
        <planeGeometry args={[item.width, item.height]} />
        {texture ? (
          <meshBasicMaterial map={texture} toneMapped={false} />
        ) : (
          <meshBasicMaterial color={item.photo.dominantColor} />
        )}
      </mesh>
    </group>
  );
}

function CameraFlyRig({
  minZ,
  maxZ,
  targetZRef,
  dragOffsetRef,
}: {
  minZ: number;
  maxZ: number;
  targetZRef: React.RefObject<number>;
  dragOffsetRef: React.RefObject<{ x: number; y: number }>;
}) {
  useFrame((state) => {
    const cam = state.camera;
    const clampedZ = Math.max(minZ, Math.min(maxZ, targetZRef.current));

    cam.position.z += (clampedZ - cam.position.z) * 0.08;
    cam.position.x += (dragOffsetRef.current.x - cam.position.x) * 0.06;
    cam.position.y += (dragOffsetRef.current.y - cam.position.y) * 0.06;
    cam.lookAt(
      dragOffsetRef.current.x * 0.25,
      dragOffsetRef.current.y * 0.25,
      cam.position.z - 8,
    );
  });

  return null;
}

export interface ConstellationScene3DProps {
  photos: readonly CuratedPhoto[];
  favoriteIds: readonly string[];
  targetZRef: React.RefObject<number>;
  dragOffsetRef: React.RefObject<{ x: number; y: number }>;
  onHoverPhoto: (photo: CuratedPhoto | null) => void;
  onSelectPhoto: (photo: CuratedPhoto) => void;
}

/**
 * Interactive 3D R3F spiral galaxy of glowing memory frames with fog and optional bloom.
 */
export default function ConstellationScene3D({
  photos,
  favoriteIds,
  targetZRef,
  dragOffsetRef,
  onHoverPhoto,
  onSelectPhoto,
}: ConstellationScene3DProps) {
  const { dprCap, enableBloom, tier } = useQuality();
  const placements = useMemo(() => computePlacements(photos), [photos]);
  const linePoints = useMemo(
    () => placements.map((p) => p.position),
    [placements],
  );
  const minZ = Math.min(2, -(photos.length * 1.45) + 8);
  const maxZ = 10;

  return (
    <Canvas
      dpr={[1, dprCap]}
      camera={{ position: [0, 0, 10], fov: 50, near: 0.1, far: 90 }}
      gl={{ alpha: true, antialias: true }}
    >
      <fogExp2 attach="fog" args={['#0A0614', 0.036]} />

      <CameraFlyRig
        minZ={minZ}
        maxZ={maxZ}
        targetZRef={targetZRef}
        dragOffsetRef={dragOffsetRef}
      />

      {linePoints.length >= 2 ? (
        <Line
          points={linePoints}
          color="#F2C879"
          lineWidth={1}
          transparent
          opacity={0.28}
        />
      ) : null}

      {placements.map((item) => (
        <PhotoFrame3D
          key={item.photo.id}
          item={item}
          isFavorite={favoriteIds.includes(item.photo.id)}
          onHover={onHoverPhoto}
          onSelect={onSelectPhoto}
        />
      ))}

      {enableBloom && tier === 'high' ? (
        <Suspense fallback={null}>
          <BloomEffect />
        </Suspense>
      ) : null}
    </Canvas>
  );
}
