import { lazy, Suspense, useState } from 'react';
import { SITE_CONFIG } from '@/content/config';
import { useMotionParallax } from '@/hooks/useMotionParallax';
import { useQuality } from '@/hooks/useQuality';
import { CosmosFallback2D } from './CosmosFallback2D';

const CosmosScene3D = lazy(() => import('./CosmosScene3D'));

/**
 * Fixed full-viewport night sky backdrop with 3D R3F canvas and 2D WebGL-free fallback.
 */
export function CosmosBackdrop() {
  const { webglSupported } = useQuality();
  const [contextLost, setContextLost] = useState(false);

  // Mount global parallax listener once
  useMotionParallax();

  const use3D =
    SITE_CONFIG.features.enable3DScenes && webglSupported && !contextLost;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-midnight"
    >
      {use3D ? (
        <Suspense fallback={<CosmosFallback2D />}>
          <CosmosScene3D onContextLost={() => setContextLost(true)} />
        </Suspense>
      ) : (
        <CosmosFallback2D />
      )}
    </div>
  );
}
