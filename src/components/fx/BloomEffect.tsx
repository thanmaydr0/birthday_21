import { Bloom, EffectComposer } from '@react-three/postprocessing';

/**
 * High-tier-only postprocessing bloom pass, lazy-loaded so mobile tiers skip downloading it.
 */
export default function BloomEffect() {
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        mipmapBlur
        luminanceThreshold={0.62}
        luminanceSmoothing={0.35}
        intensity={0.48}
      />
    </EffectComposer>
  );
}
